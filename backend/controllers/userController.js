const admin = require('../config/firebase');
const { db } = require('../config/db');

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/users/profile
// ─────────────────────────────────────────────────────────────────────────────
exports.getProfile = async (req, res, next) => {
    try {
        const { userId } = req.user;
        const snap = await db.collection('users').doc(userId).get();
        if (!snap.exists) return res.status(404).json({ success: false, message: 'User not found' });
        const user = snap.data();
        delete user.password;
        res.json({ success: true, user });
    } catch (error) {
        next(error);
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// PUT /api/users/profile
// ─────────────────────────────────────────────────────────────────────────────
exports.updateProfile = async (req, res, next) => {
    try {
        const { userId } = req.user;
        const { name, phone } = req.body;
        const updates = {};
        if (name) updates.name = name;
        if (phone) updates.phone = phone;
        updates.updatedAt = admin.firestore.FieldValue.serverTimestamp();

        await db.collection('users').doc(userId).update(updates);

        // Sync to Firebase Auth
        if (name) await admin.auth().updateUser(userId, { displayName: name });
        if (phone) await admin.auth().updateUser(userId, { phoneNumber: phone });

        res.json({ success: true, message: 'Profile updated' });
    } catch (error) {
        next(error);
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// DELETE /api/users/account  — soft delete
// ─────────────────────────────────────────────────────────────────────────────
exports.deleteAccount = async (req, res, next) => {
    try {
        const { userId } = req.user;
        await db.collection('users').doc(userId).update({
            status: 'deleted',
            deletedAt: admin.firestore.FieldValue.serverTimestamp(),
        });
        await admin.auth().deleteUser(userId);
        res.json({ success: true, message: 'Account deleted' });
    } catch (error) {
        next(error);
    }
};
