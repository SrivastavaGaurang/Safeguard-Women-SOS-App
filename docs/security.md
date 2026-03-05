# 🔐 Security Best Practices

## Authentication
- ✅ JWT with short expiry (`7d`) + stored in memory/SecureStorage (not localStorage)
- ✅ Firebase Auth as identity provider — OAuth2 compliant
- ✅ bcrypt password hashing (cost factor 12) for defense-in-depth
- ✅ Phone OTP verification via Firebase Auth before adding contacts
- ✅ Rate limiting on auth endpoints (10 req / 15 min)

## Data Security
- ✅ **AES-256 encryption** for all location coordinates before storing to Firestore/RTDB
- ✅ Location only stored in encrypted form — decrypted only server-side for authorized reads
- ✅ HTTPS-only enforcement via Helmet + `Strict-Transport-Security` header
- ✅ Environment variables via `.env` — never committed to git

## API Security
- ✅ Helmet.js sets 11+ secure HTTP headers (XSS, CSRF, content-type sniffing)
- ✅ CORS whitelist — only known origins allowed
- ✅ Request body size limit (`10kb`) prevents payload flooding
- ✅ Role-based access control (RBAC) — user / guardian / admin
- ✅ Centralized error handler prevents stack trace leakage in production

## Firebase Security
- ✅ Firestore rules enforce ownership + role checks server-side
- ✅ RTDB rules restrict writes to authenticated owner only
- ✅ Firebase Storage rules: `auth != null && request.resource.size < 50MB`
- ✅ Service Account key never exposed client-side

## Android Security
- ✅ ProGuard/R8 obfuscation enabled in release builds
- ✅ API keys in `local.properties` (not version-controlled)
- ✅ Network Security Config (`res/xml/network_security_config.xml`) to enforce HTTPS
- ✅ Location permissions requested at runtime (not manifest-only)
- ✅ `ACCESS_BACKGROUND_LOCATION` only requested when foreground service starts

## Privacy Compliance
- ✅ Data minimization — only required fields stored
- ✅ Soft-delete instead of hard-delete preserves audit trail
- ✅ Location data auto-purge: set TTL in Firestore for tracking records > 30 days

## Recommendations for Production
- [ ] Implement refresh token rotation
- [ ] Add 2FA for admin accounts
- [ ] Enable Firebase App Check (SafetyNet/Play Integrity)
- [ ] Set up Firebase Alerting for unusual auth events
- [ ] Enable Google Cloud Armor DDoS protection for backend
- [ ] Use Firebase Extensions for automatic data deletion (GDPR compliance)
