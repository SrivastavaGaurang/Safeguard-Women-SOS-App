const express = require('express');
const router = express.Router();
const { getAllUsers, getAnalytics, getSosStats, changeUserRole, deleteUser } = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

// All admin routes require valid JWT + admin role
router.use(protect);
router.use(authorize('admin'));

router.get('/users', getAllUsers);
router.get('/analytics', getAnalytics);
router.get('/sos-stats', getSosStats);
router.put('/users/:userId/role', changeUserRole);
router.delete('/users/:userId', deleteUser);

module.exports = router;
