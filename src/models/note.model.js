/**
 * src/models/note.model.js
 * Note model - all database operations for the notes table
 * All queries are scoped to user_id for data isolation
 */

const { query } = require('../config/db');

const NoteModel = {
    /**
     * Get all notes for a user with pagination and optional filters
     * @param {string} userId
     * @param {Object} options - { page, limit, pinned, archived }
     */
    findAllByUser: async (userId, options = {}) => {
        const {
            page = 1,
            limit = 10,
            pinned,
            archived,
        } = options;

        const offset = (page - 1) * limit;
        const params = [userId];
        const conditions = ['user_id = $1'];

        // Optional filters
        if (pinned !== undefined) {
            params.push(pinned === 'true');
            conditions.push(`is_pinned = $${params.length}`);
        }
        if (archived !== undefined) {
            params.push(archived === 'true');
            conditions.push(`is_archived = $${params.length}`);
        }

        const whereClause = conditions.join(' AND ');
        params.push(limit, offset);

        const sql = `
      SELECT id, user_id, title, content, color, is_pinned, is_archived, created_at, updated_at
      FROM notes
      WHERE ${whereClause}
      ORDER BY is_pinned DESC, created_at DESC
      LIMIT $${params.length - 1} OFFSET $${params.length}
    `;

        // Count query for pagination metadata
        const countSql = `SELECT COUNT(*) FROM notes WHERE ${whereClause}`;
        const countParams = params.slice(0, params.length - 2);

        const [{ rows }, countResult] = await Promise.all([
            query(sql, params),
            query(countSql, countParams),
        ]);

        return {
            notes: rows,
            total: parseInt(countResult.rows[0].count, 10),
            page: parseInt(page, 10),
            limit: parseInt(limit, 10),
            totalPages: Math.ceil(parseInt(countResult.rows[0].count, 10) / limit),
        };
    },

    /**
     * Find a single note by ID (scoped to user)
     */
    findByIdAndUser: async (id, userId) => {
        const sql = `
      SELECT id, user_id, title, content, color, is_pinned, is_archived, created_at, updated_at
      FROM notes
      WHERE id = $1 AND user_id = $2
      LIMIT 1
    `;
        const { rows } = await query(sql, [id, userId]);
        return rows[0] || null;
    },

    /**
     * Create a new note
     */
    create: async (userId, { title, content, color = '#ffffff', is_pinned = false, is_archived = false }) => {
        const sql = `
      INSERT INTO notes (user_id, title, content, color, is_pinned, is_archived)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id, user_id, title, content, color, is_pinned, is_archived, created_at, updated_at
    `;
        const { rows } = await query(sql, [userId, title, content, color, is_pinned, is_archived]);
        return rows[0];
    },

    /**
     * Update a note (scoped to user for ownership)
     * Only updates fields that are provided
     */
    update: async (id, userId, fields) => {
        const allowed = ['title', 'content', 'color', 'is_pinned', 'is_archived'];
        const setClauses = [];
        const params = [];

        allowed.forEach((field) => {
            if (fields[field] !== undefined) {
                params.push(fields[field]);
                setClauses.push(`${field} = $${params.length}`);
            }
        });

        if (setClauses.length === 0) return null;

        // Always update updated_at timestamp
        setClauses.push(`updated_at = CURRENT_TIMESTAMP`);

        params.push(id, userId);
        const sql = `
      UPDATE notes
      SET ${setClauses.join(', ')}
      WHERE id = $${params.length - 1} AND user_id = $${params.length}
      RETURNING id, user_id, title, content, color, is_pinned, is_archived, created_at, updated_at
    `;
        const { rows } = await query(sql, params);
        return rows[0] || null;
    },

    /**
     * Delete a note (scoped to user for ownership)
     */
    delete: async (id, userId) => {
        const sql = `
      DELETE FROM notes
      WHERE id = $1 AND user_id = $2
      RETURNING id
    `;
        const { rows } = await query(sql, [id, userId]);
        return rows[0] || null;
    },
};

module.exports = NoteModel;
