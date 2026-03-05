const { db } = require('../config/db');
const admin = require('../config/firebase');

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/admin/users  (admin only)
// ─────────────────────────────────────────────────────────────────────────────
exports.getAllUsers = async (req, res, next) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;

        let query = db.collection('users').where('status', '!=', 'deleted').limit(limit);
        if (req.query.startAfter) {
            const lastDoc = await db.collection('users').doc(req.query.startAfter).get();
            if (lastDoc.exists) query = query.startAfter(lastDoc);
        }

        const snap = await query.get();
        const users = snap.docs.map((d) => {
            const u = d.data();
            delete u.password;
            return u;
        });

        res.json({ success: true, count: users.length, users });
    } catch (error) {
        next(error);
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/admin/analytics
// ─────────────────────────────────────────────────────────────────────────────
exports.getAnalytics = async (req, res, next) => {
    try {
        const [usersSnap, alertsSnap, activeAlertsSnap] = await Promise.all([
            db.collection('users').count().get(),
            db.collection('sos_alerts').count().get(),
            db.collection('sos_alerts').where('status', '==', 'active').count().get(),
        ]);

        res.json({
            success: true,
            analytics: {
                totalUsers: usersSnap.data().count,
                totalAlerts: alertsSnap.data().count,
                activeAlerts: activeAlertsSnap.data().count,
                resolvedAlerts: alertsSnap.data().count - activeAlertsSnap.data().count,
            },
        });
    } catch (error) {
        next(error);
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/admin/sos-stats — recent SOS alerts
// ─────────────────────────────────────────────────────────────────────────────
exports.getSosStats = async (req, res, next) => {
    try {
        const snap = await db
            .collection('sos_alerts')
            .orderBy('timestamp', 'desc')
            .limit(50)
            .get();

        const alerts = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        res.json({ success: true, alerts });
    } catch (error) {
        next(error);
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// PUT /api/admin/users/:userId/role — change user role
// ─────────────────────────────────────────────────────────────────────────────
exports.changeUserRole = async (req, res, next) => {
    try {
        const { userId } = req.params;
        const { role } = req.body;

        const allowedRoles = ['user', 'guardian', 'admin'];
        if (!allowedRoles.includes(role)) {
            return res.status(400).json({ success: false, message: 'Invalid role' });
        }

        await db.collection('users').doc(userId).update({ role });
        res.json({ success: true, message: `User role updated to '${role}'` });
    } catch (error) {
        next(error);
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// DELETE /api/admin/users/:userId — admin force delete
// ─────────────────────────────────────────────────────────────────────────────
exports.deleteUser = async (req, res, next) => {
    try {
        const { userId } = req.params;
        await db.collection('users').doc(userId).update({
            status: 'deleted',
            deletedAt: admin.firestore.FieldValue.serverTimestamp(),
        });
        await admin.auth().deleteUser(userId);
        res.json({ success: true, message: 'User deleted by admin' });
    } catch (error) {
        next(error);
    }
};
