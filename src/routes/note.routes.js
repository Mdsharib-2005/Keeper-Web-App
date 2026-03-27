/**
 * src/routes/note.routes.js
 * Notes routes - all protected by JWT middleware
 */

const express = require('express');
const router = express.Router();

const {
    getNotes,
    getNoteById,
    createNote,
    updateNote,
    deleteNote,
} = require('../controllers/note.controller');
const { protect } = require('../middleware/auth.middleware');
const { validateNote } = require('../middleware/validate.middleware');

// Apply auth middleware to all note routes
router.use(protect);

// GET  /api/notes        - list notes (with pagination & filters)
// POST /api/notes        - create a note
router.route('/').get(getNotes).post(validateNote, createNote);

// GET    /api/notes/:id  - get single note
// PUT    /api/notes/:id  - update note
// DELETE /api/notes/:id  - delete note
router.route('/:id').get(getNoteById).put(validateNote, updateNote).delete(deleteNote);

module.exports = router;
