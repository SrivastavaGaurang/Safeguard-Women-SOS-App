const logger = require('../utils/logger');

/**
 * Centralized error handler middleware.
 * Must be registered LAST in middleware chain.
 */
const errorHandler = (err, req, res, next) => {
    let statusCode = err.statusCode || 500;
    let message = err.message || 'Internal Server Error';

    // Firebase-specific errors
    if (err.code === 'auth/id-token-expired') {
        statusCode = 401;
        message = 'Session expired. Please login again.';
    }
    if (err.code === 'auth/user-not-found') {
        statusCode = 404;
        message = 'User not found.';
    }

    // Joi Validation errors
    if (err.isJoi) {
        statusCode = 422;
        message = err.details.map((d) => d.message).join(', ');
    }

    logger.error(`${statusCode} - ${message} - ${req.originalUrl} - ${req.method} - ${req.ip}`);

    res.status(statusCode).json({
        success: false,
        message,
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
    });
};

module.exports = errorHandler;
