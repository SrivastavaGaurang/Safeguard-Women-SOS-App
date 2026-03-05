# 🛢️ Firestore Database Schema

## Collection: `users`

| Field | Type | Description |
|-------|------|-------------|
| `userId` | `string` | Firebase Auth UID (document ID) |
| `name` | `string` | Full name |
| `email` | `string` | Email address |
| `phone` | `string` | Phone number in E.164 format |
| `password` | `string` | bcrypt hashed (server-side only) |
| `role` | `string` | `user` \| `guardian` \| `admin` |
| `fcmToken` | `string?` | Latest device FCM token |
| `emergencyContacts` | `EmergencyContact[]` | Embedded contact list |
| `avatar` | `string?` | Profile image URL |
| `createdAt` | `Timestamp` | Account creation time |
| `lastActive` | `Timestamp` | Last seen |
| `status` | `string?` | `active` \| `deleted` |

### `EmergencyContact` (embedded)
```json
{
  "contactId": "1715000000000",
  "name": "Mom",
  "phone": "+919876543210",
  "email": "mom@example.com",
  "relationship": "Mother",
  "verified": true,
  "addedAt": "2026-03-05T06:01:00Z"
}
```

---

## Collection: `sos_alerts`

| Field | Type | Description |
|-------|------|-------------|
| `alertId` | `string` | UUID v4 (document ID) |
| `userId` | `string` | Who triggered the alert |
| `timestamp` | `Timestamp` | When SOS was triggered |
| `liveLocation` | `object` | `{ lat: encrypted_str, lng: encrypted_str }` |
| `address` | `string?` | Reverse geocoded address |
| `status` | `string` | `active` \| `resolved` |
| `resolvedAt` | `Timestamp?` | When SOS was resolved |

---

## Collection: `live_tracking`

| Field | Type | Description |
|-------|------|-------------|
| Auto-ID | — | Document per location point |
| `userId` | `string` | Owner of this breadcrumb |
| `latitude` | `string` | AES-encrypted latitude |
| `longitude` | `string` | AES-encrypted longitude |
| `timestamp` | `Timestamp` | Recording time |
| `accuracy` | `float?` | GPS accuracy in meters |
| `speed` | `float?` | Speed in m/s |

---

## Firebase Realtime Database: `live_tracking/{userId}`

```json
{
  "lat": "<encrypted>",
  "lng": "<encrypted>",
  "accuracy": 4.5,
  "speed": 0.2,
  "updatedAt": 1709000000000,
  "isSOSActive": true,
  "alertId": "uuid-here"
}
```

> ⚡ RTDB is used for real-time streaming (WebSocket). Firestore `live_tracking` stores the historical breadcrumb trail.

---

## Recommended Firestore Indexes

| Collection | Fields |
|------------|--------|
| `sos_alerts` | `userId ASC, timestamp DESC` |
| `sos_alerts` | `status ASC, timestamp DESC` |
| `live_tracking` | `userId ASC, timestamp DESC` |
