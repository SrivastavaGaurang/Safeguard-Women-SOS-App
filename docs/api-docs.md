# 🔌 Women Safety SOS — API Documentation

**Base URL:** `https://your-backend.onrender.com/api`  
**Auth:** All protected endpoints require `Authorization: Bearer <JWT_TOKEN>` header.

---

## 🔐 Auth Endpoints

### `POST /auth/register`
Register new user account.

**Body:**
```json
{ "name": "Priya Sharma", "email": "priya@email.com", "password": "Secure123!", "phone": "+919876543210" }
```
**Response `201`:**
```json
{ "success": true, "token": "<jwt>", "userId": "uid123", "name": "Priya Sharma", "email": "priya@email.com" }
```

---

### `POST /auth/login`
Authenticate with email + password.

**Body:** `{ "email": "...", "password": "..." }`  
**Response `200`:** `{ "success": true, "token": "<jwt>", "user": { ... } }`

---

### `POST /auth/google`
Exchange Firebase ID token for a backend JWT.

**Body:** `{ "idToken": "<firebase_id_token>" }`

---

### `PUT /auth/fcm-token` 🔒
Update device FCM token.

**Body:** `{ "fcmToken": "device_fcm_token_string" }`

---

### `GET /auth/me` 🔒
Fetch authenticated user's profile.

---

## 🚨 SOS Endpoints

### `POST /sos/trigger` 🔒
**Trigger emergency SOS alert.**

**Body:**
```json
{ "latitude": 28.6139, "longitude": 77.2090, "address": "Connaught Place, New Delhi" }
```
**Response `201`:**
```json
{ "success": true, "alertId": "uuid-v4", "message": "SOS triggered. 2 guardian(s) notified." }
```

---

### `GET /sos/active` 🔒
Get user's currently active SOS alerts.

---

### `PUT /sos/resolve/:alertId` 🔒
Mark an alert as resolved.

---

### `GET /sos/history` 🔒
Get last 20 SOS alerts for authenticated user.

---

## 📍 Tracking Endpoints

### `POST /tracking/update` 🔒
Push current location (called every 5s by Android foreground service).

**Body:** `{ "latitude": 28.61, "longitude": 77.20, "accuracy": 4.5, "speed": 0.2 }`

---

### `GET /tracking/live/:userId` 🔒
Get current live location of a user (for guardian view).

**Response:** `{ "success": true, "location": { "latitude": ..., "longitude": ..., "isSOSActive": true } }`

---

### `GET /tracking/history` 🔒
Get paginated route history (query param `?limit=50`).

---

### `DELETE /tracking/stop` 🔒
Stop live tracking flag.

---

## 👥 Emergency Contacts

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/contacts` 🔒 | List all emergency contacts |
| `POST` | `/contacts` 🔒 | Add emergency contact |
| `DELETE` | `/contacts/:contactId` 🔒 | Remove contact |
| `PUT` | `/contacts/:contactId/verify` 🔒 | Mark as OTP verified |

**Add Contact Body:** `{ "name": "Rahul", "phone": "+919876543210", "relationship": "Brother" }`

---

## 👤 User Profile

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/users/profile` 🔒 | Get profile |
| `PUT` | `/users/profile` 🔒 | Update name/phone |
| `DELETE` | `/users/account` 🔒 | Delete account |

---

## 🛡️ Admin Endpoints (admin role only)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/admin/users` | List all users (paginated) |
| `GET` | `/admin/analytics` | Aggregate stats |
| `GET` | `/admin/sos-stats` | Recent 50 SOS alerts |
| `PUT` | `/admin/users/:userId/role` | Change user role |
| `DELETE` | `/admin/users/:userId` | Delete user |

---

## Error Codes

| Status | Meaning |
|--------|---------|
| `401` | Missing / Invalid / Expired JWT |
| `403` | Insufficient role |
| `404` | Resource not found |
| `422` | Validation error |
| `429` | Rate limit exceeded |
| `500` | Internal server error |

---

## Rate Limits

| Endpoint Group | Limit |
|----------------|-------|
| Auth (login/register) | 10 req / 15 min |
| SOS trigger | 30 req / 1 min |
| General API | 100 req / 15 min |
