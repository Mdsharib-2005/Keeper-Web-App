/**
 * src/middleware/error.middleware.js
 * Centralized error handler - must be registered LAST in Express
 */

const errorHandler = (err, req, res, next) => {
    // Log error details for debugging
    console.error(`[Error] ${req.method} ${req.originalUrl} →`, err.message);
    if (process.env.NODE_ENV === 'development') {
        console.error(err.stack);
    }

    // PostgreSQL unique violation (email duplicate)
    if (err.code === '23505') {
        return res.status(409).json({
            success: false,
            message: 'A record with that value already exists.',
            field: err.detail,
        });
    }

    // PostgreSQL invalid UUID format
    if (err.code === '22P02') {
        return res.status(400).json({
            success: false,
            message: 'Invalid ID format.',
        });
    }

    // PostgreSQL foreign key violation
    if (err.code === '23503') {
        return res.status(400).json({
            success: false,
            message: 'Referenced record does not exist.',
        });
    }

    // Default to 500 Internal Server Error
    const statusCode = err.statusCode || 500;
    return res.status(statusCode).json({
        success: false,
        message: err.message || 'An unexpected server error occurred.',
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
    });
};

/**
 * 404 handler - for unmatched routes
 */
const notFound = (req, res) => {
    res.status(404).json({
        success: false,
        message: `Route not found: ${req.method} ${req.originalUrl}`,
    });
};

module.exports = { errorHandler, notFound };
