const admin = require('../config/firebase');
const { db, rtdb } = require('../config/db');
const { encryptLocation, decryptLocation } = require('../utils/encryption');
const logger = require('../utils/logger');

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/tracking/update  — push a new location point
// ─────────────────────────────────────────────────────────────────────────────
exports.updateLocation = async (req, res, next) => {
    try {
        const { userId } = req.user;
        const { latitude, longitude, accuracy, speed } = req.body;

        const encryptedLoc = encryptLocation({ latitude, longitude });
        const now = Date.now();

        // Write to Realtime DB — this is what guardians subscribe to in real-time
        await rtdb.ref(`live_tracking/${userId}`).update({
            lat: encryptedLoc.lat,
            lng: encryptedLoc.lng,
            accuracy: accuracy || null,
            speed: speed || null,
            updatedAt: now,
        });

        // Also append to Firestore for persistent route history
        await db.collection('live_tracking').add({
            userId,
            latitude: encryptedLoc.lat,
            longitude: encryptedLoc.lng,
            timestamp: admin.firestore.FieldValue.serverTimestamp(),
            accuracy: accuracy || null,
            speed: speed || null,
        });

        res.json({ success: true, message: 'Location updated' });
    } catch (error) {
        next(error);
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/tracking/live/:userId — get current live position
// ─────────────────────────────────────────────────────────────────────────────
exports.getLiveLocation = async (req, res, next) => {
    try {
        const { userId } = req.params;
        const snap = await rtdb.ref(`live_tracking/${userId}`).once('value');
        const data = snap.val();

        if (!data) {
            return res.status(404).json({ success: false, message: 'No live tracking data found' });
        }

        // Decrypt before sending to authorized guardian
        const decrypted = data.lat
            ? decryptLocation({ lat: data.lat, lng: data.lng })
            : null;

        res.json({
            success: true,
            location: {
                latitude: decrypted?.latitude,
                longitude: decrypted?.longitude,
                accuracy: data.accuracy,
                speed: data.speed,
                updatedAt: data.updatedAt,
                isSOSActive: data.isSOSActive || false,
            },
        });
    } catch (error) {
        next(error);
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/tracking/history — paginated route history
// ─────────────────────────────────────────────────────────────────────────────
exports.getRouteHistory = async (req, res, next) => {
    try {
        const { userId } = req.user;
        const limit = parseInt(req.query.limit) || 50;

        const snap = await db
            .collection('live_tracking')
            .where('userId', '==', userId)
            .orderBy('timestamp', 'desc')
            .limit(limit)
            .get();

        const history = snap.docs.map((doc) => {
            const d = doc.data();
            const decrypted = decryptLocation({ lat: d.latitude, lng: d.longitude });
            return {
                id: doc.id,
                latitude: decrypted.latitude,
                longitude: decrypted.longitude,
                timestamp: d.timestamp,
                accuracy: d.accuracy,
                speed: d.speed,
            };
        });

        res.json({ success: true, history });
    } catch (error) {
        next(error);
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// DELETE /api/tracking/stop — clear live tracking flag
// ─────────────────────────────────────────────────────────────────────────────
exports.stopTracking = async (req, res, next) => {
    try {
        const { userId } = req.user;
        await rtdb.ref(`live_tracking/${userId}/isSOSActive`).set(false);
        res.json({ success: true, message: 'Tracking stopped' });
    } catch (error) {
        next(error);
    }
};
