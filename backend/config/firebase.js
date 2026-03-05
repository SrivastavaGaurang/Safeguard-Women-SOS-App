const admin = require('firebase-admin');
const logger = require('../utils/logger');

if (!admin.apps.length) {
    try {
        admin.initializeApp({
            credential: admin.credential.cert({
                projectId: process.env.FIREBASE_PROJECT_ID,
                clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
                privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
            }),
            databaseURL: process.env.FIREBASE_DATABASE_URL,
        });
        logger.info('✅ Firebase Admin SDK initialized');
    } catch (error) {
        logger.error(`❌ Firebase Admin initialization failed: ${error.message}`);
        process.exit(1);
    }
}

module.exports = admin;
