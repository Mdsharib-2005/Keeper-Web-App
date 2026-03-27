/**
 * src/models/user.model.js
 * User model - all database operations for the users table
 * Uses parameterized queries to prevent SQL injection
 */

const { query } = require('../config/db');

const UserModel = {
    /**
     * Find user by email (includes password for auth verification)
     */
    findByEmail: async (email) => {
        const sql = `
      SELECT id, name, email, password, created_at
      FROM users
      WHERE email = $1
      LIMIT 1
    `;
        const { rows } = await query(sql, [email]);
        return rows[0] || null;
    },

    /**
     * Find user by ID (excludes password)
     */
    findById: async (id) => {
        const sql = `
      SELECT id, name, email, created_at
      FROM users
      WHERE id = $1
      LIMIT 1
    `;
        const { rows } = await query(sql, [id]);
        return rows[0] || null;
    },

    /**
     * Create a new user
     * @param {string} name
     * @param {string} email
     * @param {string} hashedPassword - Already bcrypt-hashed
     * @returns {Object} Created user (without password)
     */
    create: async (name, email, hashedPassword) => {
        const sql = `
      INSERT INTO users (name, email, password)
      VALUES ($1, $2, $3)
      RETURNING id, name, email, created_at
    `;
        const { rows } = await query(sql, [name, email, hashedPassword]);
        return rows[0];
    },

    /**
     * Check if a user exists with the given email
     */
    existsByEmail: async (email) => {
        const sql = `SELECT id FROM users WHERE email = $1 LIMIT 1`;
        const { rows } = await query(sql, [email]);
        return rows.length > 0;
    },
};

module.exports = UserModel;
