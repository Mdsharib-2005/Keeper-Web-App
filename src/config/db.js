/**
 * src/config/db.js
 * PostgreSQL connection pool configuration
 * Uses connection pooling for production efficiency
 */

const { Pool } = require('pg');
require('dotenv').config();

// Create a connection pool (recommended over single Client for web apps)
const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    // Pool configuration for production
    max: 20,                // Maximum number of clients in the pool
    idleTimeoutMillis: 30000, // Close idle clients after 30 seconds
    connectionTimeoutMillis: 2000, // Return error after 2 seconds if no connection available
});

// Log pool errors to prevent app crash
pool.on('error', (err, client) => {
    console.error('[DB] Unexpected error on idle client:', err.message);
    process.exit(-1);
});

/**
 * Test database connection on startup
 */
const connectDB = async () => {
    try {
        const client = await pool.connect();
        console.log('[DB] PostgreSQL connected successfully');
        client.release();
    } catch (err) {
        console.error('[DB] Connection failed:', err.message);
        process.exit(1);
    }
};

/**
 * Helper to run a parameterized query
 * @param {string} text   - SQL query string
 * @param {Array}  params - Query parameters
 */
const query = (text, params) => pool.query(text, params);

module.exports = { pool, query, connectDB };
