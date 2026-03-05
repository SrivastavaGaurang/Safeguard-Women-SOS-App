const jwt = require('jsonwebtoken');
const admin = require('../config/firebase');

/**
 * Verify JWT token in Authorization header.
 * Also optionally validates Firebase ID token for mobile clients.
 */
const protect = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ success: false, message: 'No token provided' });
        }

        const token = authHeader.split(' ')[1];

        // Verify JWT
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    } catch (error) {
        if (error.name === 'JsonWebTokenError') {
            return res.status(401).json({ success: false, message: 'Invalid token' });
        }
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({ success: false, message: 'Token expired' });
        }
        next(error);
    }
};

/**
 * Role-based access control middleware factory.
 * Usage: authorize('admin') or authorize('user', 'guardian')
 */
const authorize = (...roles) => (req, res, next) => {
    if (!roles.includes(req.user?.role)) {
        return res.status(403).json({
            success: false,
            message: `Role '${req.user?.role}' is not authorized to access this route`,
        });
    }
    next();
};

/**
 * Verify Firebase ID Token (for mobile clients using Firebase Auth directly).
 */
const verifyFirebaseToken = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader?.startsWith('Bearer ')) {
            return res.status(401).json({ success: false, message: 'No Firebase token provided' });
        }

        const idToken = authHeader.split(' ')[1];
        const decodedToken = await admin.auth().verifyIdToken(idToken);
        req.firebaseUser = decodedToken;
        next();
    } catch (error) {
        return res.status(401).json({ success: false, message: 'Invalid Firebase token', error: error.message });
    }
};

module.exports = { protect, authorize, verifyFirebaseToken };
