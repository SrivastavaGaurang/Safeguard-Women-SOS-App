# 🚀 Deployment Guide

## Backend — Render.com (Recommended)

1. Push `backend/` to a **GitHub repository**
2. Go to [render.com](https://render.com) → New → **Web Service**
3. Connect your GitHub repo → select `backend/` as root dir
4. Settings:
   - **Runtime:** Node
   - **Build command:** `npm install`
   - **Start command:** `node server.js`
5. **Environment Variables:** Add all keys from `backend/.env.example`
6. Deploy — your API will be live at `https://your-app.onrender.com`

> 🆓 Render free tier spins down after inactivity. Use Railway.app for always-on.

---

## Backend — Railway.app

```bash
npm install -g @railway/cli
railway login
cd backend
railway init
railway up
```
Set environment variables via Railway dashboard.

---

## Backend — AWS EC2

```bash
# 1. Launch Ubuntu EC2 (t2.micro free tier)
# 2. SSH in and install Node
sudo apt update && sudo apt install nodejs npm nginx -y

# 3. Clone repo
git clone https://github.com/yourusername/sos-backend.git
cd sos-backend && npm install

# 4. Create .env with your values
cp .env.example .env && nano .env

# 5. Install PM2 for process management
npm install -g pm2
pm2 start server.js --name sos-backend
pm2 startup && pm2 save

# 6. Setup Nginx reverse proxy to port 5000
# 7. Add SSL with Certbot (Let's Encrypt)
sudo certbot --nginx -d yourdomain.com
```

---

## Web Dashboard — Firebase Hosting

```bash
# Install Firebase CLI
npm install -g firebase-tools
firebase login

# In web/ directory:
npm run build

# Initialize hosting (only first time)
firebase init hosting
# - Public directory: dist
# - Single page app: Yes
# - No GitHub auto-deploy needed

# Deploy
firebase deploy --only hosting
```
Live at: `https://your-project.web.app`

---

## Android — Play Store

1. Open `android/` in **Android Studio**
2. Add `google-services.json` to `app/`
3. Update `BASE_URL` in `app/build.gradle.kts` (release block)
4. **Build → Generate Signed APK/Bundle**
5. Create keystore and sign the APK
6. Upload `.aab` to **Google Play Console → Internal Testing → Production**

---

## Firestore / RTDB Rules Deployment

```bash
firebase deploy --only firestore:rules
firebase deploy --only database
```
