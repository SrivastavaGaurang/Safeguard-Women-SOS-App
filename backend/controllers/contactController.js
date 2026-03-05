const admin = require('../config/firebase');
const { db } = require('../config/db');

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/contacts
// ─────────────────────────────────────────────────────────────────────────────
exports.getContacts = async (req, res, next) => {
    try {
        const { userId } = req.user;
        const userSnap = await db.collection('users').doc(userId).get();
        const { emergencyContacts = [] } = userSnap.data();
        res.json({ success: true, contacts: emergencyContacts });
    } catch (error) {
        next(error);
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/contacts — add emergency contact
// ─────────────────────────────────────────────────────────────────────────────
exports.addContact = async (req, res, next) => {
    try {
        const { userId } = req.user;
        const { name, phone, email, relationship } = req.body;

        const newContact = {
            contactId: Date.now().toString(),
            name,
            phone,
            email: email || null,
            relationship: relationship || 'Contact',
            verified: false,
            addedAt: new Date().toISOString(),
        };

        await db.collection('users').doc(userId).update({
            emergencyContacts: admin.firestore.FieldValue.arrayUnion(newContact),
        });

        res.status(201).json({ success: true, contact: newContact });
    } catch (error) {
        next(error);
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// DELETE /api/contacts/:contactId
// ─────────────────────────────────────────────────────────────────────────────
exports.removeContact = async (req, res, next) => {
    try {
        const { userId } = req.user;
        const { contactId } = req.params;

        const userSnap = await db.collection('users').doc(userId).get();
        const contacts = userSnap.data().emergencyContacts || [];
        const updated = contacts.filter((c) => c.contactId !== contactId);

        await db.collection('users').doc(userId).update({ emergencyContacts: updated });
        res.json({ success: true, message: 'Contact removed' });
    } catch (error) {
        next(error);
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// PUT /api/contacts/:contactId/verify  — mark contact as verified (OTP confirmed)
// ─────────────────────────────────────────────────────────────────────────────
exports.verifyContact = async (req, res, next) => {
    try {
        const { userId } = req.user;
        const { contactId } = req.params;

        const userSnap = await db.collection('users').doc(userId).get();
        const contacts = userSnap.data().emergencyContacts || [];
        const updated = contacts.map((c) =>
            c.contactId === contactId ? { ...c, verified: true } : c
        );

        await db.collection('users').doc(userId).update({ emergencyContacts: updated });
        res.json({ success: true, message: 'Contact verified' });
    } catch (error) {
        next(error);
    }
};
