const express = require('express');
const router = express.Router();
const { triggerSOS, getActiveAlerts, resolveAlert, getAlertHistory } = require('../controllers/sosController');
const { protect } = require('../middleware/auth');
const { sosRateLimiter } = require('../middleware/rateLimiter');

router.use(protect);

// @route   POST /api/sos/trigger
router.post('/trigger', sosRateLimiter, triggerSOS);

// @route   GET /api/sos/active
router.get('/active', getActiveAlerts);

// @route   PUT /api/sos/resolve/:alertId
router.put('/resolve/:alertId', resolveAlert);

// @route   GET /api/sos/history
router.get('/history', getAlertHistory);

module.exports = router;
