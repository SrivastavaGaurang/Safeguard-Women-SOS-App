# 🔥 Firebase Setup Guide

## Step 1: Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Click **Add Project** → name it `women-safety-sos`
3. Enable **Google Analytics** (optional but recommended)

---

## Step 2: Enable Firebase Services

### Authentication
- Firebase Console → **Authentication → Sign-in method**
- Enable: **Email/Password**, **Google**, **Phone**

### Firestore Database
- Firebase Console → **Firestore Database → Create database**
- Start in **production mode**
- Choose region: `asia-south1` (Mumbai) for India-based apps
- Upload `database/firestore.rules` via **Rules tab**

### Realtime Database
- Firebase Console → **Realtime Database → Create database**
- Choose region close to your users
- Upload `database/realtime-db.rules.json` via **Rules tab**

### Firebase Cloud Messaging (FCM)
- Already enabled by default
- Backend uses **Admin SDK** → no extra setup needed
- Android: add `google-services.json` to `android/app/`

### Firebase Storage
- Enable for media uploads (background recordings)
- Set rules to allow authenticated users to upload to `recordings/{userId}/`

### Firebase Hosting
- For the React web dashboard:
```bash
npm install -g firebase-tools
firebase login
cd web && npm run build
firebase init hosting
# Public dir: dist | Single-page app: Yes
firebase deploy --only hosting
```

---

## Step 3: Get Configuration Keys

### Android
1. Firebase Console → Project Settings → Your apps → **Add app (Android)**
2. Package name: `com.womensos.app`
3. Download `google-services.json`
4. Place it in `android/app/google-services.json`

### Web
1. Firebase Console → Project Settings → Your apps → **Add app (Web)**
2. Copy `firebaseConfig` object
3. Set each value in `web/.env` (use `VITE_FIREBASE_*` prefix)

### Backend (Admin SDK)
1. Firebase Console → Project Settings → **Service Accounts**
2. Click **Generate new private key**
3. Download the JSON file
4. Extract the values into `backend/.env`:
   - `FIREBASE_PROJECT_ID`
   - `FIREBASE_CLIENT_EMAIL`
   - `FIREBASE_PRIVATE_KEY`

---

## Step 4: Create Firestore Indexes

Go to Firebase Console → Firestore → **Indexes** → Create composite index:

| Collection | Field 1 | Field 2 |
|------------|---------|---------|
| `sos_alerts` | `userId ASC` | `timestamp DESC` |
| `sos_alerts` | `status ASC` | `timestamp DESC` |
| `live_tracking` | `userId ASC` | `timestamp DESC` |

---

## Step 5: Add Google Maps API Key

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Enable APIs: **Maps SDK for Android**, **Maps JavaScript API**, **Geocoding API**
3. Create API Key — restrict it to your app's package and web origin
4. Android: set `MAPS_API_KEY` in `local.properties`
5. Web: set `VITE_GOOGLE_MAPS_API_KEY` in `web/.env`
6. Backend: set `GOOGLE_MAPS_API_KEY` in `backend/.env`
