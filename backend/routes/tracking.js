const express = require('express');
const router = express.Router();
const { updateLocation, getLiveLocation, getRouteHistory, stopTracking } = require('../controllers/trackingController');
const { protect } = require('../middleware/auth');

router.use(protect);

// @route   POST /api/tracking/update
router.post('/update', updateLocation);

// @route   GET /api/tracking/live/:userId  — for guardians/self
router.get('/live/:userId', getLiveLocation);

// @route   GET /api/tracking/history
router.get('/history', getRouteHistory);

// @route   DELETE /api/tracking/stop
router.delete('/stop', stopTracking);

module.exports = router;
