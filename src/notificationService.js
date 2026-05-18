const admin = require('firebase-admin');

class NotificationService {
  constructor() {
    this.tokens = new Set();
    this.initFirebase();
  }

  initFirebase() {
    try {
      // Try to initialize with service account file
      const serviceAccount = require('../firebase-adminsdk.json');
      
      admin.initializeApp({
        credential: admin.credential.cert(serviceAccount)
      });
      
      console.log('Firebase initialized successfully');
    } catch (error) {
      console.warn('Firebase initialization failed. Using environment variables...');
      
      // Fallback to environment variables
      try {
        admin.initializeApp({
          credential: admin.credential.cert({
            projectId: process.env.FIREBASE_PROJECT_ID,
            privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
            clientEmail: process.env.FIREBASE_CLIENT_EMAIL
          })
        });
        console.log('Firebase initialized with environment variables');
      } catch (envError) {
        console.error('Firebase initialization failed:', envError.message);
        console.log('FCM notifications will not work. Please configure Firebase.');
      }
    }
  }

  registerToken(token) {
    if (token) {
      this.tokens.add(token);
      console.log('FCM token registered:', token.substring(0, 20) + '...');
    }
  }

  async sendNotification(data) {
    if (this.tokens.size === 0) {
      console.log('⚠️  No FCM tokens registered. Notification not sent.');
      return { success: false, reason: 'no_tokens' };
    }

    // FCM Notification structure sesuai requirements:
    // - title: Event title
    // - body: Detection details
    // - image: Captured frame (imageUrl)
    // - confidence: Detection confidence score
    const message = {
      notification: {
        title: data.title || 'Line Crossing Detected',
        body: data.body || `Person detected with ${(data.confidence * 100).toFixed(1)}% confidence`,
        imageUrl: data.imageUrl || data.image // Image dari detection
      },
      data: {
        confidence: String((data.confidence * 100).toFixed(2)),
        timestamp: String(data.timestamp || Date.now()),
        bbox: data.bbox ? JSON.stringify(data.bbox) : '[]',
        direction: data.direction || 'unknown',
        eventType: 'line_crossing'
      },
      tokens: Array.from(this.tokens),
      // Android specific options untuk rich notification
      android: {
        notification: {
          imageUrl: data.imageUrl || data.image,
          priority: 'high',
          defaultSound: true
        }
      },
      // iOS specific options
      apns: {
        payload: {
          aps: {
            'mutable-content': 1,
            sound: 'default'
          }
        },
        fcm_options: {
          image: data.imageUrl || data.image
        }
      }
    };

    try {
      const response = await admin.messaging().sendMulticast(message);
      console.log(`✅ FCM Notification sent: ${response.successCount} success, ${response.failureCount} failed`);
      console.log(`   Title: ${message.notification.title}`);
      console.log(`   Confidence: ${message.data.confidence}%`);
      console.log(`   Image: ${message.notification.imageUrl ? 'Included' : 'None'}`);
      
      // Remove invalid tokens
      if (response.failureCount > 0) {
        response.responses.forEach((resp, idx) => {
          if (!resp.success) {
            const failedToken = Array.from(this.tokens)[idx];
            this.tokens.delete(failedToken);
            console.log('Removed invalid FCM token');
          }
        });
      }
      
      return { success: true, response };
    } catch (error) {
      console.error('Error sending notification:', error.message);
      return { success: false, error: error.message };
    }
  }
}

module.exports = NotificationService;
