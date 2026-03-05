const express = require('express');
const router = express.Router();
const { register, login, googleSignIn, updateFcmToken, getMe } = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const { authRateLimiter } = require('../middleware/rateLimiter');

// @route   POST /api/auth/register
// @access  Public
router.post('/register', authRateLimiter, register);

// @route   POST /api/auth/login
// @access  Public
router.post('/login', authRateLimiter, login);

// @route   POST /api/auth/google
// @access  Public  — exchange Firebase ID token for JWT
router.post('/google', authRateLimiter, googleSignIn);

// @route   PUT /api/auth/fcm-token
// @access  Private
router.put('/fcm-token', protect, updateFcmToken);

// @route   GET /api/auth/me
// @access  Private
router.get('/me', protect, getMe);

module.exports = router;
