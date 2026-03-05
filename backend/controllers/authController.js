const admin = require('../config/firebase');
const { db } = require('../config/db');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const logger = require('../utils/logger');

/**
 * Generate a signed JWT for our own REST API.
 */
const signToken = (userId, role = 'user') =>
    jwt.sign({ userId, role }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    });

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/auth/register
// ─────────────────────────────────────────────────────────────────────────────
exports.register = async (req, res, next) => {
    try {
        const { name, email, password, phone } = req.body;

        // Create Firebase Auth user
        const firebaseUser = await admin.auth().createUser({
            email,
            password,
            displayName: name,
            phoneNumber: phone,
        });

        const userId = firebaseUser.uid;

        // Hash password for our own records (Defense-in-depth)
        const hashedPassword = await bcrypt.hash(password, 12);

        // Store user profile in Firestore
        await db.collection('users').doc(userId).set({
            userId,
            name,
            email,
            phone,
            password: hashedPassword,
            role: 'user',
            fcmToken: null,
            emergencyContacts: [],
            createdAt: admin.firestore.FieldValue.serverTimestamp(),
            lastActive: admin.firestore.FieldValue.serverTimestamp(),
        });

        const token = signToken(userId, 'user');

        logger.info(`New user registered: ${email} (${userId})`);
        res.status(201).json({ success: true, token, userId, name, email });
    } catch (error) {
        if (error.code === 'auth/email-already-exists') {
            return res.status(409).json({ success: false, message: 'Email already registered' });
        }
        next(error);
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/auth/login
// ─────────────────────────────────────────────────────────────────────────────
exports.login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        // Get user from Firestore
        const usersSnap = await db.collection('users').where('email', '==', email).limit(1).get();
        if (usersSnap.empty) {
            return res.status(401).json({ success: false, message: 'Invalid credentials' });
        }

        const userDoc = usersSnap.docs[0].data();

        // Verify password
        const isMatch = await bcrypt.compare(password, userDoc.password);
        if (!isMatch) {
            return res.status(401).json({ success: false, message: 'Invalid credentials' });
        }

        // Update last active
        await db.collection('users').doc(userDoc.userId).update({
            lastActive: admin.firestore.FieldValue.serverTimestamp(),
        });

        const token = signToken(userDoc.userId, userDoc.role);

        res.json({
            success: true,
            token,
            user: {
                userId: userDoc.userId,
                name: userDoc.name,
                email: userDoc.email,
                role: userDoc.role,
            },
        });
    } catch (error) {
        next(error);
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/auth/google
// Exchange Firebase ID token for our own JWT
// ─────────────────────────────────────────────────────────────────────────────
exports.googleSignIn = async (req, res, next) => {
    try {
        const { idToken } = req.body;

        const decodedToken = await admin.auth().verifyIdToken(idToken);
        const { uid, name, email, picture } = decodedToken;

        // Upsert user in Firestore
        const userRef = db.collection('users').doc(uid);
        const userSnap = await userRef.get();

        if (!userSnap.exists) {
            await userRef.set({
                userId: uid,
                name,
                email,
                phone: null,
                password: null,
                role: 'user',
                avatar: picture || null,
                fcmToken: null,
                emergencyContacts: [],
                createdAt: admin.firestore.FieldValue.serverTimestamp(),
                lastActive: admin.firestore.FieldValue.serverTimestamp(),
            });
        } else {
            await userRef.update({ lastActive: admin.firestore.FieldValue.serverTimestamp() });
        }

        const token = signToken(uid, userSnap.data()?.role || 'user');
        res.json({ success: true, token, userId: uid, name, email });
    } catch (error) {
        next(error);
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// PUT /api/auth/fcm-token  — save device FCM token
// ─────────────────────────────────────────────────────────────────────────────
exports.updateFcmToken = async (req, res, next) => {
    try {
        const { fcmToken } = req.body;
        const { userId } = req.user;

        await db.collection('users').doc(userId).update({ fcmToken });
        res.json({ success: true, message: 'FCM token updated' });
    } catch (error) {
        next(error);
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/auth/me
// ─────────────────────────────────────────────────────────────────────────────
exports.getMe = async (req, res, next) => {
    try {
        const { userId } = req.user;
        const userSnap = await db.collection('users').doc(userId).get();
        if (!userSnap.exists) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }
        const user = userSnap.data();
        delete user.password;
        res.json({ success: true, user });
    } catch (error) {
        next(error);
    }
};
