/**
 * src/controllers/note.controller.js
 * CRUD handlers for notes (all routes are user-scoped)
 */

const NoteModel = require('../models/note.model');

// ----------------------------------------------------------------
// GET /api/notes
// Query params: page, limit, pinned, archived
// ----------------------------------------------------------------
const getNotes = async (req, res, next) => {
    try {
        const { page = 1, limit = 10, pinned, archived } = req.query;

        const result = await NoteModel.findAllByUser(req.user.id, {
            page,
            limit,
            pinned,
            archived,
        });

        return res.status(200).json({
            success: true,
            data: result,
        });
    } catch (err) {
        next(err);
    }
};

// ----------------------------------------------------------------
// GET /api/notes/:id
// ----------------------------------------------------------------
const getNoteById = async (req, res, next) => {
    try {
        const note = await NoteModel.findByIdAndUser(req.params.id, req.user.id);
        if (!note) {
            return res.status(404).json({ success: false, message: 'Note not found.' });
        }
        return res.status(200).json({ success: true, data: { note } });
    } catch (err) {
        next(err);
    }
};

// ----------------------------------------------------------------
// POST /api/notes
// ----------------------------------------------------------------
const createNote = async (req, res, next) => {
    try {
        const { title, content, color, is_pinned, is_archived } = req.body;

        const note = await NoteModel.create(req.user.id, {
            title,
            content,
            color,
            is_pinned,
            is_archived,
        });

        console.log(`[Notes] Created note ${note.id} for user ${req.user.id}`);

        return res.status(201).json({
            success: true,
            message: 'Note created.',
            data: { note },
        });
    } catch (err) {
        next(err);
    }
};

// ----------------------------------------------------------------
// PUT /api/notes/:id
// ----------------------------------------------------------------
const updateNote = async (req, res, next) => {
    try {
        const { title, content, color, is_pinned, is_archived } = req.body;

        const note = await NoteModel.update(req.params.id, req.user.id, {
            title,
            content,
            color,
            is_pinned,
            is_archived,
        });

        if (!note) {
            return res.status(404).json({ success: false, message: 'Note not found or access denied.' });
        }

        return res.status(200).json({
            success: true,
            message: 'Note updated.',
            data: { note },
        });
    } catch (err) {
        next(err);
    }
};

// ----------------------------------------------------------------
// DELETE /api/notes/:id
// ----------------------------------------------------------------
const deleteNote = async (req, res, next) => {
    try {
        const deleted = await NoteModel.delete(req.params.id, req.user.id);
        if (!deleted) {
            return res.status(404).json({ success: false, message: 'Note not found or access denied.' });
        }

        console.log(`[Notes] Deleted note ${req.params.id} for user ${req.user.id}`);

        return res.status(200).json({
            success: true,
            message: 'Note deleted successfully.',
        });
    } catch (err) {
        next(err);
    }
};

module.exports = { getNotes, getNoteById, createNote, updateNote, deleteNote };
