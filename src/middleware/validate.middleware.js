/**
 * src/middleware/validate.middleware.js
 * Input validation middleware factory
 * Validates request body fields before hitting controllers
 */

/**
 * Validates registration input
 */
const validateRegister = (req, res, next) => {
    const { name, email, password } = req.body;
    const errors = [];

    if (!name || name.trim().length < 2) {
        errors.push('Name must be at least 2 characters.');
    }
    if (name && name.trim().length > 100) {
        errors.push('Name must not exceed 100 characters.');
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        errors.push('A valid email address is required.');
    }
    if (!password || password.length < 6) {
        errors.push('Password must be at least 6 characters.');
    }

    if (errors.length > 0) {
        return res.status(400).json({ success: false, message: errors[0], errors });
    }
    next();
};

/**
 * Validates login input
 */
const validateLogin = (req, res, next) => {
    const { email, password } = req.body;
    const errors = [];

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        errors.push('A valid email address is required.');
    }
    if (!password) {
        errors.push('Password is required.');
    }

    if (errors.length > 0) {
        return res.status(400).json({ success: false, message: errors[0], errors });
    }
    next();
};

/**
 * Validates note creation and update input
 */
const validateNote = (req, res, next) => {
    const { title, color } = req.body;
    const errors = [];

    if (title !== undefined && title.length > 255) {
        errors.push('Title must not exceed 255 characters.');
    }
    if (color !== undefined && !/^#[0-9A-Fa-f]{3,6}$/.test(color)) {
        errors.push('Color must be a valid hex color (e.g. #ffffff).');
    }

    if (errors.length > 0) {
        return res.status(400).json({ success: false, message: errors[0], errors });
    }
    next();
};

module.exports = { validateRegister, validateLogin, validateNote };
