require('dotenv').config();
const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const cors = require('cors');
const path = require('path');
const VideoAnalytics = require('./src/videoAnalytics');
const NotificationService = require('./src/notificationService');

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Initialize services
const videoAnalytics = new VideoAnalytics();
const notificationService = new NotificationService();

// WebSocket connection
wss.on('connection', (ws) => {
  console.log('Client connected');

  ws.on('message', (message) => {
    try {
      const data = JSON.parse(message);
      
      if (data.type === 'SET_LINE') {
        videoAnalytics.setLineCrossing(data.line);
        ws.send(JSON.stringify({ type: 'LINE_SET', success: true }));
      } else if (data.type === 'START_ANALYTICS') {
        videoAnalytics.start();
        ws.send(JSON.stringify({ type: 'ANALYTICS_STARTED' }));
      } else if (data.type === 'STOP_ANALYTICS') {
        videoAnalytics.stop();
        ws.send(JSON.stringify({ type: 'ANALYTICS_STOPPED' }));
      } else if (data.type === 'REGISTER_FCM_TOKEN') {
        notificationService.registerToken(data.token);
        ws.send(JSON.stringify({ type: 'TOKEN_REGISTERED' }));
      }
    } catch (error) {
      console.error('WebSocket message error:', error);
    }
  });

  ws.on('close', () => {
    console.log('Client disconnected');
  });
});

// Broadcast analytics data to all connected clients
videoAnalytics.on('count', (data) => {
  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(JSON.stringify({
        type: 'PEOPLE_COUNT',
        count: data.count,
        timestamp: data.timestamp
      }));
    }
  });
});

// Handle line crossing events
videoAnalytics.on('lineCrossing', async (data) => {
  // Broadcast ke semua connected clients via WebSocket
  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(JSON.stringify({
        type: 'LINE_CROSSED',
        data: data
      }));
    }
  });

  // Send FCM notification dengan gambar, title, dan confidence
  // Sesuai requirements: image + title + confidence
  await notificationService.sendNotification({
    title: 'Line Crossing Detected',
    body: `Person detected crossing line with ${(data.confidence * 100).toFixed(1)}% confidence`,
    confidence: data.confidence,
    image: data.image,
    imageUrl: data.imageUrl,
    bbox: data.bbox,
    direction: data.direction,
    timestamp: data.timestamp
  });
});

// API endpoints
app.get('/api/status', (req, res) => {
  res.json({
    status: 'running',
    analytics: videoAnalytics.isRunning()
  });
});

app.post('/api/line', (req, res) => {
  const { line } = req.body;
  videoAnalytics.setLineCrossing(line);
  res.json({ success: true });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
