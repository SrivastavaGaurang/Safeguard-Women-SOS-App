const admin = require('../config/firebase');
const logger = require('./logger');

/**
 * Send FCM push notification to a single device token.
 * @param {string} token - FCM device token
 * @param {string} title - Notification title
 * @param {string} body - Notification body
 * @param {object} data - Extra key-value data payload
 */
const sendPushNotification = async (token, title, body, data = {}) => {
    if (!token) return;
    const message = {
        notification: { title, body },
        data: Object.fromEntries(
            Object.entries(data).map(([k, v]) => [k, String(v)])
        ),
        android: {
            priority: 'high',
            notification: { channelId: 'sos_alerts', sound: 'emergency_siren' },
        },
        token,
    };
    try {
        const response = await admin.messaging().send(message);
        logger.info(`FCM sent: ${response}`);
        return response;
    } catch (error) {
        logger.error(`FCM error: ${error.message}`);
    }
};

/**
 * Send FCM to multiple tokens (multicast, up to 500 tokens).
 * @param {string[]} tokens
 */
const sendMulticastNotification = async (tokens, title, body, data = {}) => {
    if (!tokens?.length) return;
    const message = {
        notification: { title, body },
        data: Object.fromEntries(
            Object.entries(data).map(([k, v]) => [k, String(v)])
        ),
        android: { priority: 'high' },
        tokens,
    };
    try {
        const response = await admin.messaging().sendEachForMulticast(message);
        logger.info(`FCM Multicast: ${response.successCount} sent, ${response.failureCount} failed`);
        return response;
    } catch (error) {
        logger.error(`FCM Multicast error: ${error.message}`);
    }
};

/**
 * Send SOS alert notification to a list of tokens.
 */
const sendSOSAlert = async (guardianTokens, senderName, location) => {
    return sendMulticastNotification(
        guardianTokens,
        '🚨 SOS ALERT — HELP NEEDED!',
        `${senderName} has triggered an emergency SOS. Tap to view live location.`,
        {
            type: 'SOS_ALERT',
            senderName,
            latitude: location?.latitude?.toString() || '',
            longitude: location?.longitude?.toString() || '',
        }
    );
};

module.exports = { sendPushNotification, sendMulticastNotification, sendSOSAlert };
