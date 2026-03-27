/**
 * src/middleware/auth.middleware.js
 * JWT authentication middleware
 * Protects routes by verifying Bearer tokens
 */

const jwt = require('jsonwebtoken');
const UserModel = require('../models/user.model');

const protect = async (req, res, next) => {
    try {
        // 1. Extract token from Authorization header
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                success: false,
                message: 'Access denied. No token provided.',
            });
        }

        const token = authHeader.split(' ')[1];

        // 2. Verify token signature and expiry
        let decoded;
        try {
            decoded = jwt.verify(token, process.env.JWT_SECRET);
        } catch (jwtErr) {
            const message =
                jwtErr.name === 'TokenExpiredError'
                    ? 'Token expired. Please log in again.'
                    : 'Invalid token. Please log in again.';
            return res.status(401).json({ success: false, message });
        }

        // 3. Check user still exists in database
        const user = await UserModel.findById(decoded.id);
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'The user belonging to this token no longer exists.',
            });
        }

        // 4. Attach user to request object for downstream handlers
        req.user = user;
        next();
    } catch (err) {
        next(err);
    }
};

module.exports = { protect };
