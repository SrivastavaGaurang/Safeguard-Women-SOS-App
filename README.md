# 🛡️ Women Safety SOS App

> A production-grade, cross-platform emergency safety application for women — built with Android (Kotlin), React.js, Node.js, and Firebase.

[![License: MIT](https://img.shields.io/badge/License-MIT-red.svg)](LICENSE)
[![Platform](https://img.shields.io/badge/Platform-Android%20%7C%20Web-red)]()
[![Backend](https://img.shields.io/badge/Backend-Node.js%20Express-green)]()
[![Database](https://img.shields.io/badge/Database-Firebase-orange)]()

---

## 📁 Project Structure

```
Sos_App/
├── backend/        # Node.js + Express REST API
├── android/        # Kotlin Android App (MVVM)
├── web/            # React.js Guardian/Admin Dashboard
├── database/       # Firestore schema, rules, RTDB rules
├── docs/           # All documentation
└── README.md
```

---

## 🚀 Quick Start

### Backend
```bash
cd backend
npm install
cp .env.example .env   # Fill in your credentials
node server.js
```

### Web Dashboard
```bash
cd web
npm install
npm run dev
```

### Android
- Open `android/` in Android Studio
- Sync Gradle
- Add `google-services.json` to `app/`
- Run on emulator or device

---

## 🌟 Core Features

| Feature | Android | Web |
|---------|---------|-----|
| 🔴 One-Tap SOS | ✅ | — |
| 📍 Live Location Tracking | ✅ | ✅ (view) |
| 👫 Emergency Contacts | ✅ | — |
| 🔔 Fake Call | ✅ | — |
| 📳 Shake to SOS | ✅ | — |
| 🗺️ Guardian Live Map | — | ✅ |
| 📊 Admin Dashboard | — | ✅ |
| 🔐 Secure Auth (JWT + Firebase) | ✅ | ✅ |

---

## 📖 Documentation

| Document | Path |
|----------|------|
| Firebase Setup Guide | [docs/firebase-setup.md](docs/firebase-setup.md) |
| API Documentation | [docs/api-docs.md](docs/api-docs.md) |
| Deployment Guide | [docs/deployment-guide.md](docs/deployment-guide.md) |
| Security Best Practices | [docs/security.md](docs/security.md) |
| Scalability Plan | [docs/scalability.md](docs/scalability.md) |
| Database Schema | [database/firestore-schema.md](database/firestore-schema.md) |

---

## 🛠️ Tech Stack

**Mobile:** Kotlin · Jetpack Compose · MVVM · Retrofit · FusedLocationProvider · FCM  
**Web:** React.js · Vite · Tailwind CSS · React Router v6 · Google Maps JS API  
**Backend:** Node.js · Express.js · JWT · Firebase Admin SDK · Winston · Helmet  
**Cloud:** Firebase Auth · Firestore · Realtime DB · FCM · Storage · Hosting  

---

## 👨‍💻 Developed By

**MCA Final Year Major Project**  
Department of Computer Applications  
© 2026 — All rights reserved
