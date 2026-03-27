/**
 * src/app.js
 * Express application setup
 * Registers middleware, routes, and error handlers
 */

const express = require('express');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/auth.routes');
const noteRoutes = require('./routes/note.routes');
const { errorHandler, notFound } = require('./middleware/error.middleware');

const app = express();

// ----------------------------------------------------------------
// CORS - Allow frontend origin from env variable
// ----------------------------------------------------------------
app.use(
    cors({
        origin: process.env.CLIENT_ORIGIN || 'http://localhost:3000',
        methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization'],
        credentials: true,
    })
);

// ----------------------------------------------------------------
// Body parsing
// ----------------------------------------------------------------
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true }));

// ----------------------------------------------------------------
// Request logging (simple but informative)
// ----------------------------------------------------------------
app.use((req, _res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
    next();
});

// ----------------------------------------------------------------
// Health check (no auth required)
// ----------------------------------------------------------------
app.get('/api/health', (_req, res) => {
    res.status(200).json({
        success: true,
        message: 'Keeper API is running.',
        timestamp: new Date().toISOString(),
    });
});

// ----------------------------------------------------------------
// API Routes
// ----------------------------------------------------------------
app.use('/api/auth', authRoutes);
app.use('/api/notes', noteRoutes);

// ----------------------------------------------------------------
// Error handlers (must be registered AFTER routes)
// ----------------------------------------------------------------
app.use(notFound);
app.use(errorHandler);

module.exports = app;
