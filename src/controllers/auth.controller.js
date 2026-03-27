/**
 * src/controllers/auth.controller.js
 * Handles user registration and login
 */

const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const UserModel = require('../models/user.model');

const SALT_ROUNDS = 12;

/**
 * Generate a signed JWT for a user
 * @param {string} userId
 * @returns {string} JWT token
 */
const signToken = (userId) => {
    return jwt.sign(
        { id: userId },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );
};

// ----------------------------------------------------------------
// POST /api/auth/register
// ----------------------------------------------------------------
const register = async (req, res, next) => {
    try {
        const { name, email, password } = req.body;

        // Check if email is already taken
        const emailExists = await UserModel.existsByEmail(email);
        if (emailExists) {
            return res.status(409).json({
                success: false,
                message: 'An account with this email already exists.',
            });
        }

        // Hash password with bcrypt
        const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

        // Create user in database
        const user = await UserModel.create(name, email, hashedPassword);

        // Issue JWT
        const token = signToken(user.id);

        console.log(`[Auth] New user registered: ${email}`);

        return res.status(201).json({
            success: true,
            message: 'Account created successfully.',
            data: { token, user },
        });
    } catch (err) {
        next(err);
    }
};

// ----------------------------------------------------------------
// POST /api/auth/login
// ----------------------------------------------------------------
const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        // Fetch user including hashed password
        const user = await UserModel.findByEmail(email);
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password.',
            });
        }

        // Compare provided password with stored hash
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password.',
            });
        }

        // Issue JWT
        const token = signToken(user.id);

        // Remove password before sending response
        const { password: _pw, ...userWithoutPassword } = user;

        console.log(`[Auth] User logged in: ${email}`);

        return res.status(200).json({
            success: true,
            message: 'Login successful.',
            data: { token, user: userWithoutPassword },
        });
    } catch (err) {
        next(err);
    }
};

// ----------------------------------------------------------------
// GET /api/auth/me  (get current authenticated user)
// ----------------------------------------------------------------
const getMe = async (req, res, next) => {
    try {
        const user = await UserModel.findById(req.user.id);
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found.' });
        }
        return res.status(200).json({ success: true, data: { user } });
    } catch (err) {
        next(err);
    }
};

module.exports = { register, login, getMe };
