const admin = require('../config/firebase');

/**
 * Firestore instance — for structured, queryable data
 */
const db = admin.firestore();
db.settings({ ignoreUndefinedProperties: true });

/**
 * Realtime Database instance — for live tracking (low-latency, streaming)
 */
const rtdb = admin.database();

module.exports = { db, rtdb };
