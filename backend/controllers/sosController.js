const admin = require('../config/firebase');
const { db, rtdb } = require('../config/db');
const { v4: uuidv4 } = require('uuid');
const { encryptLocation } = require('../utils/encryption');
const { sendSOSAlert } = require('../utils/fcm');
const logger = require('../utils/logger');

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/sos/trigger
// ─────────────────────────────────────────────────────────────────────────────
exports.triggerSOS = async (req, res, next) => {
    try {
        const { userId } = req.user;
        const { latitude, longitude, address } = req.body;

        const alertId = uuidv4();
        const timestamp = admin.firestore.FieldValue.serverTimestamp();

        // Encrypt location
        const encryptedLocation = encryptLocation({ latitude, longitude });

        // Save SOS alert to Firestore
        await db.collection('sos_alerts').doc(alertId).set({
            alertId,
            userId,
            timestamp,
            liveLocation: encryptedLocation,
            address: address || '',
            status: 'active',
            resolvedAt: null,
        });

        // Fetch user profile and emergency contacts
        const userSnap = await db.collection('users').doc(userId).get();
        const userData = userSnap.data();

        const contactIds = (userData.emergencyContacts || []).map((c) => c.userId).filter(Boolean);
        const guardianTokens = [];

        // Gather FCM tokens of contacts
        if (contactIds.length > 0) {
            const contactRefs = contactIds.map((id) => db.collection('users').doc(id).get());
            const contactSnaps = await Promise.all(contactRefs);
            contactSnaps.forEach((snap) => {
                if (snap.exists && snap.data().fcmToken) {
                    guardianTokens.push(snap.data().fcmToken);
                }
            });
        }

        // Send push alerts
        if (guardianTokens.length > 0) {
            await sendSOSAlert(guardianTokens, userData.name, { latitude, longitude });
        }

        // Write live location to Realtime DB for streaming
        await rtdb.ref(`live_tracking/${userId}`).set({
            latitude,
            longitude,
            timestamp: Date.now(),
            alertId,
            isSOSActive: true,
        });

        logger.warn(`🚨 SOS TRIGGERED by ${userId} at [${latitude}, ${longitude}]`);

        res.status(201).json({
            success: true,
            alertId,
            message: `SOS triggered. ${guardianTokens.length} guardian(s) notified.`,
        });
    } catch (error) {
        next(error);
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/sos/active
// ─────────────────────────────────────────────────────────────────────────────
exports.getActiveAlerts = async (req, res, next) => {
    try {
        const { userId } = req.user;
        const snap = await db
            .collection('sos_alerts')
            .where('userId', '==', userId)
            .where('status', '==', 'active')
            .orderBy('timestamp', 'desc')
            .limit(5)
            .get();

        const alerts = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        res.json({ success: true, alerts });
    } catch (error) {
        next(error);
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// PUT /api/sos/resolve/:alertId
// ─────────────────────────────────────────────────────────────────────────────
exports.resolveAlert = async (req, res, next) => {
    try {
        const { alertId } = req.params;
        const { userId } = req.user;

        const alertRef = db.collection('sos_alerts').doc(alertId);
        const alertSnap = await alertRef.get();
        if (!alertSnap.exists) {
            return res.status(404).json({ success: false, message: 'Alert not found' });
        }
        if (alertSnap.data().userId !== userId) {
            return res.status(403).json({ success: false, message: 'Unauthorized' });
        }

        await alertRef.update({
            status: 'resolved',
            resolvedAt: admin.firestore.FieldValue.serverTimestamp(),
        });

        // Clear live tracking on RTDB
        await rtdb.ref(`live_tracking/${userId}/isSOSActive`).set(false);

        res.json({ success: true, message: 'SOS resolved' });
    } catch (error) {
        next(error);
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/sos/history
// ─────────────────────────────────────────────────────────────────────────────
exports.getAlertHistory = async (req, res, next) => {
    try {
        const { userId } = req.user;
        const snap = await db
            .collection('sos_alerts')
            .where('userId', '==', userId)
            .orderBy('timestamp', 'desc')
            .limit(20)
            .get();

        const alerts = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        res.json({ success: true, alerts });
    } catch (error) {
        next(error);
    }
};
