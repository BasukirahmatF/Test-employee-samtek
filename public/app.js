// Inisialisasi WebSocket dan Canvas
let ws = null;
let crossingCount = 0;
const canvas = document.getElementById('overlay');
const ctx = canvas.getContext('2d');

// Konfigurasi detection line permanent
const currentLine = {
  x1: 60,
  y1: 300,
  x2: 900,
  y2: 300
};

// Konfigurasi Firebase (opsional untuk notifikasi)
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};

let messaging = null;
try {
  firebase.initializeApp(firebaseConfig);
  messaging = firebase.messaging();
} catch (error) {
  console.log('Firebase tidak dikonfigurasi:', error);
}

// Koneksi WebSocket dengan auto-reconnect
function connectWebSocket() {
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  const wsUrl = `${protocol}//${window.location.hostname}:${window.location.port || 3000}`;
  
  ws = new WebSocket(wsUrl);

  ws.onopen = () => {
    console.log('WebSocket terhubung');
    updateStatus(true);
    drawLine();
    sendLine();
  };

  ws.onmessage = (event) => handleWebSocketMessage(JSON.parse(event.data));
  ws.onclose = () => {
    console.log('WebSocket terputus');
    updateStatus(false);
    setTimeout(connectWebSocket, 3000);
  };
  ws.onerror = (error) => console.error('WebSocket error:', error);
}

// Handler untuk pesan dari server
function handleWebSocketMessage(data) {
  const handlers = {
    'PEOPLE_COUNT': () => updatePeopleCount(data.count),
    'LINE_CROSSED': () => handleLineCrossing(data.data),
    'LINE_SET': () => console.log('Line detection diset'),
    'ANALYTICS_STARTED': () => console.log('Analytics dimulai'),
    'ANALYTICS_STOPPED': () => console.log('Analytics dihentikan')
  };
  
  handlers[data.type]?.();
}

// Update status koneksi di UI
function updateStatus(online) {
  const statusEl = document.getElementById('status');
  const statusClass = online ? 'online' : 'offline';
  const statusText = online ? 'Connected' : 'Disconnected';
  statusEl.innerHTML = `<span class="dot ${statusClass}"></span> ${statusText}`;
}

// Update people count di dashboard
function updatePeopleCount(count) {
  document.getElementById('peopleCount').textContent = count;
}

// Handler untuk line crossing detection
function handleLineCrossing(data) {
  crossingCount++;
  document.getElementById('crossingCount').textContent = crossingCount;
  addEvent({
    title: 'Line Crossing Detected',
    details: `Confidence: ${(data.confidence * 100).toFixed(1)}%`,
    timestamp: data.timestamp
  });
}

// Tambah event ke log (max 10 events)
function addEvent(event) {
  const eventsList = document.getElementById('eventsList');
  const noEvents = eventsList.querySelector('.no-events');
  if (noEvents) noEvents.remove();

  const eventEl = document.createElement('div');
  eventEl.className = 'event-item';
  eventEl.innerHTML = `
    <div class="event-time">${new Date(event.timestamp).toLocaleTimeString()}</div>
    <div class="event-title">${event.title}</div>
    <div class="event-details">${event.details}</div>
  `;
  
  eventsList.insertBefore(eventEl, eventsList.firstChild);
  while (eventsList.children.length > 10) {
    eventsList.removeChild(eventsList.lastChild);
  }
}

// Gambar counting zone dan detection line di canvas
function drawLine() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  
  // Hitung ukuran zona counting berdasarkan detection line
  const zone = {
    x: currentLine.x1 - 50,
    y: 200,
    width: (currentLine.x2 - currentLine.x1) + 100,
    height: 250
  };
  
  // Gambar zona counting (background + border)
  ctx.fillStyle = 'rgba(30, 64, 175, 0.15)';
  ctx.fillRect(zone.x, zone.y, zone.width, zone.height);
  ctx.strokeStyle = 'rgba(30, 64, 175, 0.4)';
  ctx.lineWidth = 2;
  ctx.setLineDash([10, 5]);
  ctx.strokeRect(zone.x, zone.y, zone.width, zone.height);
  ctx.setLineDash([]);
  
  // Label zona counting
  ctx.fillStyle = 'rgba(30, 64, 175, 0.9)';
  ctx.fillRect(zone.x + 10, zone.y + 10, 150, 35);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 14px Arial';
  ctx.fillText('Zona Counting', zone.x + 20, zone.y + 32);
  
  // Gambar detection line (garis merah putus-putus)
  ctx.strokeStyle = '#ef4444';
  ctx.lineWidth = 4;
  ctx.setLineDash([10, 5]);
  ctx.beginPath();
  ctx.moveTo(currentLine.x1, currentLine.y1);
  ctx.lineTo(currentLine.x2, currentLine.y2);
  ctx.stroke();
  ctx.setLineDash([]);
  
  // Gambar titik awal dan akhir line
  ctx.fillStyle = '#ef4444';
  [currentLine.x1, currentLine.x2].forEach((x, i) => {
    ctx.beginPath();
    ctx.arc(x, i === 0 ? currentLine.y1 : currentLine.y2, 6, 0, 2 * Math.PI);
    ctx.fill();
  });
  
  // Label detection line dengan arrow
  const midX = (currentLine.x1 + currentLine.x2) / 2;
  const midY = (currentLine.y1 + currentLine.y2) / 2;
  
  ctx.fillStyle = 'rgba(239, 68, 68, 0.95)';
  ctx.fillRect(midX - 75, midY - 40, 150, 30);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 13px Arial';
  ctx.fillText('🚶 DETECTION LINE', midX - 65, midY - 18);
  
  // Gambar arrow ke line
  ctx.strokeStyle = '#ef4444';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(midX, midY - 10);
  ctx.lineTo(midX, midY + 5);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(midX, midY + 5);
  ctx.lineTo(midX - 5, midY);
  ctx.lineTo(midX + 5, midY);
  ctx.closePath();
  ctx.fillStyle = '#ef4444';
  ctx.fill();
}

// Kirim konfigurasi line ke server
function sendLine() {
  if (ws?.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify({ type: 'SET_LINE', line: currentLine }));
  }
}

// Event handlers untuk tombol Start/Stop Analytics
document.getElementById('startBtn').addEventListener('click', () => {
  if (ws?.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify({ type: 'START_ANALYTICS' }));
    document.getElementById('startBtn').disabled = true;
    document.getElementById('stopBtn').disabled = false;
  }
});

document.getElementById('stopBtn').addEventListener('click', () => {
  if (ws?.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify({ type: 'STOP_ANALYTICS' }));
    document.getElementById('startBtn').disabled = false;
    document.getElementById('stopBtn').disabled = true;
  }
});

// Handler untuk enable push notifications via Firebase
document.getElementById('enableNotifications').addEventListener('click', async () => {
  if (!messaging) {
    alert('Firebase belum dikonfigurasi');
    return;
  }

  try {
    const permission = await Notification.requestPermission();
    if (permission !== 'granted') return;

    const token = await messaging.getToken({ vapidKey: 'YOUR_VAPID_KEY' });
    console.log('FCM Token:', token);
    
    if (ws?.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ type: 'REGISTER_FCM_TOKEN', token }));
    }
    
    document.getElementById('enableNotifications').textContent = 'Enabled ✓';
    document.getElementById('enableNotifications').disabled = true;
    
    messaging.onMessage((payload) => {
      console.log('Notifikasi diterima:', payload);
      new Notification(payload.notification.title, {
        body: payload.notification.body,
        icon: '/icon.png'
      });
    });
  } catch (error) {
    console.error('Notification error:', error);
    alert('Gagal mengaktifkan notifikasi');
  }
});

// Inisialisasi WebSocket saat halaman load
connectWebSocket();
