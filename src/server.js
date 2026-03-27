/**
 * src/server.js
 * HTTP server entry point
 * Handles graceful startup and shutdown
 */

require('dotenv').config();
const app = require('./app');
const { connectDB, pool } = require('./config/db');

const PORT = process.env.PORT || 5000;

// ----------------------------------------------------------------
// Start server after verifying DB connection
// ----------------------------------------------------------------
const startServer = async () => {
    await connectDB(); // Will exit process on failure

    const server = app.listen(PORT, () => {
        console.log(`\n🚀 Keeper API running on http://localhost:${PORT}`);
        console.log(`   Environment : ${process.env.NODE_ENV || 'development'}`);
        console.log(`   Frontend    : ${process.env.CLIENT_ORIGIN || 'http://localhost:5173'}\n`);
    });

    // ----------------------------------------------------------------
    // Graceful shutdown handlers
    // ----------------------------------------------------------------
    const shutdown = async (signal) => {
        console.log(`\n[Server] Received ${signal}. Shutting down gracefully...`);
        server.close(async () => {
            console.log('[Server] HTTP server closed.');
            await pool.end();
            console.log('[DB] Connection pool closed.');
            process.exit(0);
        });

        // Force exit if graceful shutdown takes too long
        setTimeout(() => {
            console.error('[Server] Forced shutdown after timeout.');
            process.exit(1);
        }, 10000);
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));

    // Handle unhandled promise rejections
    process.on('unhandledRejection', (reason, promise) => {
        console.error('[Server] Unhandled Rejection at:', promise, 'reason:', reason);
        shutdown('unhandledRejection');
    });
};

startServer();
