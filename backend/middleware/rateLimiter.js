const rateLimit = require('express-rate-limit');
const logger = require('../utils/logger');

/**
 * General API Rate Limiter — 100 requests per 15 minutes
 */
const rateLimiter = rateLimit({
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
    max: parseInt(process.env.RATE_LIMIT_MAX) || 100,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
        logger.warn(`Rate limit exceeded: ${req.ip} → ${req.originalUrl}`);
        res.status(429).json({
            success: false,
            message: 'Too many requests, please try again later.',
        });
    },
});

/**
 * Strict Auth Rate Limiter — 10 login attempts per 15 minutes
 */
const authRateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    message: {
        success: false,
        message: 'Too many authentication attempts. Please wait 15 minutes.',
    },
});

/**
 * SOS Bypass Rate Limiter — much higher limit for emergency endpoints
 */
const sosRateLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 30,
    message: {
        success: false,
        message: 'SOS rate limit reached.',
    },
});

module.exports = { rateLimiter, authRateLimiter, sosRateLimiter };
