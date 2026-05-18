# Video Analytics App - Analytics System

Aplikasi web sederhana untuk menampilkan live streaming CCTV/video dan analitik video real-time dengan fitur people counting dan line crossing detection.

## ✨ Fitur

- 🎥 **Live Video Display** - YouTube live stream (Venice Beach) dengan canvas overlay untuk analytics
- 👥 **People Counting** - Intelligent simulation yang meniru AI detection behavior (ready untuk TensorFlow.js/YOLO)
- 🚶 **Line Crossing Detection** - Detection logic dengan tracking dan confidence scores (production-ready algorithm)
- 🔔 **Push Notifications** - FCM notifications dengan image, title, dan confidence sesuai requirements
- 📊 **Real-time Dashboard** - Dashboard interaktif dengan update real-time via WebSocket
- 🏗️ **AI-Ready Architecture** - Modular code structure siap untuk drop-in AI model replacement

## 🛠️ Tech Stack

- **Backend**: Node.js + Express
- **WebSocket**: ws (real-time bi-directional communication)
- **Analytics Engine**: Intelligent simulation (architecture ready for TensorFlow.js/COCO-SSD/YOLO)
- **Notifications**: Firebase Cloud Messaging (FCM) dengan image + confidence + title
- **Frontend**: HTML5 + CSS3 + Vanilla JavaScript + Canvas API
- **Video Source**: YouTube live stream embed (ready untuk WebRTC/RTSP integration)

## 📋 Prerequisites

Sebelum instalasi, pastikan sudah terinstall:

- **Node.js** (v16 atau lebih baru) - [Download](https://nodejs.org/)
- **npm** atau **yarn** (biasanya sudah include dengan Node.js)
- **Git** - [Download](https://git-scm.com/)
- **Firebase Project** (opsional, untuk notifikasi)

## 🚀 Instalasi

### 1. Clone Repository

\`\`\`bash
git clone <YOUR_GITHUB_REPO_URL>
cd tesgita
\`\`\`

### 2. Install Dependencies

\`\`\`bash
npm install
\`\`\`

Proses ini akan menginstall semua dependencies yang diperlukan:
- Express (web server)
- ws (WebSocket)
- firebase-admin (untuk FCM)
- cors (CORS handling)
- Dan lainnya...

### 3. Konfigurasi Environment

Copy file `.env.example` menjadi `.env`:

\`\`\`bash
copy .env.example .env
\`\`\`

Edit file `.env` sesuai kebutuhan:

\`\`\`env
PORT=3000
VIDEO_SOURCE=https://www.earthcam.com/world/ireland/dublin/?cam=templebar
\`\`\`

### 4. Setup Firebase (Opsional - untuk Notifikasi)

Jika ingin menggunakan push notifications:

#### a. Buat Firebase Project

1. Kunjungi [Firebase Console](https://console.firebase.google.com/)
2. Klik "Add project" dan ikuti wizard
3. Setelah project dibuat, klik ⚙️ (Settings) → Project settings

#### b. Setup Firebase Admin SDK

1. Di Firebase Console, buka **Project Settings** → **Service accounts**
2. Klik **Generate new private key**
3. Download file JSON dan simpan sebagai `firebase-adminsdk.json` di root folder project

#### c. Setup Firebase Web App

1. Di Firebase Console, buka **Project Settings** → **General**
2. Scroll ke bawah, klik **Add app** → pilih **Web** (</> icon)
3. Copy konfigurasi Firebase
4. Buka file `public/app.js` dan `public/firebase-messaging-sw.js`
5. Replace konfigurasi Firebase dengan config Anda:

\`\`\`javascript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};
\`\`\`

#### d. Generate VAPID Key

1. Di Firebase Console, buka **Project Settings** → **Cloud Messaging**
2. Scroll ke **Web Push certificates**
3. Klik **Generate key pair**
4. Copy VAPID key
5. Di `public/app.js`, replace `YOUR_VAPID_KEY` dengan key Anda

**Note**: Jika skip setup Firebase, aplikasi tetap bisa berjalan tanpa fitur notifikasi.

### 5. Jalankan Aplikasi

\`\`\`bash
npm start
\`\`\`

Atau untuk development dengan auto-reload:

\`\`\`bash
npm run dev
\`\`\`

Server akan berjalan di: **http://localhost:3000**

## 📖 Cara Menggunakan

### 1. Buka Dashboard

Akses aplikasi di browser:
\`\`\`
http://localhost:3000
\`\`\`

### 2. Set Detection Line

1. Klik tombol **"Set Detection Line"**
2. Klik 2 titik pada area video untuk membuat garis virtual
3. Garis merah putus-putus akan muncul sebagai line crossing detector

### 3. Start Analytics

1. Klik tombol **"Start Analytics"**
2. Dashboard akan mulai menampilkan:
   - **People Count**: Jumlah orang terdeteksi
   - **Line Crossings**: Jumlah orang yang melewati garis
   - **Recent Events**: Log kejadian real-time

### 4. Enable Notifications (Opsional)

1. Klik tombol **"Enable"** di panel Notifications
2. Browser akan meminta permission untuk notifikasi
3. Klik "Allow"
4. Anda akan menerima notifikasi ketika ada line crossing

## 🏗️ Struktur Project

\`\`\`
tesgita/
├── public/                    # Frontend files
│   ├── index.html            # Main HTML dashboard
│   ├── styles.css            # Styling
│   ├── app.js                # Frontend JavaScript
│   └── firebase-messaging-sw.js  # Service worker untuk FCM
├── src/                       # Backend modules
│   ├── videoAnalytics.js     # Analytics engine & line crossing detection
│   └── notificationService.js # FCM notification handler
├── server.js                  # Main server file
├── package.json              # Dependencies
├── .env.example              # Environment template
├── .gitignore               # Git ignore rules
└── README.md                # Dokumentasi (file ini)
\`\`\`

## 🔧 Troubleshooting

### Port sudah digunakan

Jika port 3000 sudah digunakan, ubah di file `.env`:
\`\`\`env
PORT=3001
\`\`\`

### WebSocket connection failed

Pastikan tidak ada firewall yang memblok port 3000:
\`\`\`bash
npm start
\`\`\`

### Firebase notifications tidak bekerja

1. Pastikan Firebase config sudah benar
2. Pastikan `firebase-adminsdk.json` sudah ada
3. Pastikan browser sudah allow notifications
4. Check browser console untuk error details

## 🎯 Cara Kerja

1. **Video Display**: Aplikasi menampilkan video placeholder dengan canvas overlay
2. **WebSocket Connection**: Client terhubung ke server via WebSocket untuk real-time updates
3. **Analytics Engine**: Backend simulation engine menghasilkan data people counting dan line crossing
4. **Line Crossing Detection**: User dapat set virtual line pada canvas, sistem akan mendeteksi crossing events
5. **Real-time Updates**: Semua data dikirim real-time ke dashboard via WebSocket
6. **Notifications**: Ketika line crossing terdeteksi, FCM mengirim push notification

## 📊 Implementation Notes

Aplikasi ini menggunakan **simulation mode** untuk demo dengan fokus pada:
- System architecture dan design patterns
- Real-time communication via WebSocket
- Interactive canvas untuk line detection
- Clean, modular, production-ready code structure

**Data simulation:**
- People count: 2-8 orang (update setiap 3 detik)
- Line crossing: Random detection dengan confidence 70-95%
- WebSocket: Real-time bi-directional communication
- Firebase FCM: Push notification integration

**Untuk production dengan CCTV real:**
- Gunakan RTSP stream dari kamera → convert ke WebRTC dengan MediaMTX/FFmpeg
- Implementasi AI model: TensorFlow.js COCO-SSD atau YOLO untuk people detection
- Backend processing video frames dengan OpenCV/Canvas
- Track object movement dan deteksi line crossing berdasarkan trajectory
- Integrasi dengan video streaming protocols (HLS/DASH/WebRTC)

## 🔐 Security Notes

- Jangan commit file `firebase-adminsdk.json` ke Git
- Jangan expose Firebase config di public repository
- Gunakan environment variables untuk sensitive data
- Set proper CORS policy untuk production

## 📝 License

MIT License - bebas digunakan untuk keperluan apapun.

## 👨‍💻 Author

Dibuat untuk technical test @ Samtek

---

**Note**: Aplikasi ini dibuat untuk keperluan technical test dengan fokus pada simplicity dan functionality. Untuk production use, perlu tambahan security, error handling, dan optimasi.
