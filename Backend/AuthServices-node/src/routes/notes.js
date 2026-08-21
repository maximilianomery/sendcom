const express = require('express');
const { v4: uuidv4 } = require('uuid');
const db = require('../db');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

// All notes routes require authentication
router.use(authMiddleware);

// GET /api/notes - List all notes for the authenticated user
router.get('/', (req, res) => {
  try {
    const notes = db.prepare(`
      SELECT * FROM notes 
      WHERE user_id = ? 
      ORDER BY is_pinned DESC, updated_at DESC
    `).all(req.user.userId);

    res.json(notes);
  } catch (error) {
    console.error('Get notes error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// GET /api/notes/:id - Get a single note
router.get('/:id', (req, res) => {
  try {
    const note = db.prepare(`
      SELECT * FROM notes 
      WHERE id = ? AND user_id = ?
    `).get(req.params.id, req.user.userId);

    if (!note) {
      return res.status(404).json({ message: 'Note not found' });
    }

    res.json(note);
  } catch (error) {
    console.error('Get note error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// POST /api/notes - Create a new note
router.post('/', (req, res) => {
  try {
    const { title, content, color } = req.body;

    if (!title || title.trim() === '') {
      return res.status(400).json({ message: 'Title is required' });
    }

    const id = uuidv4();
    const noteColor = color || '#ffffff';

    db.prepare(`
      INSERT INTO notes (id, user_id, title, content, color)
      VALUES (?, ?, ?, ?, ?)
    `).run(id, req.user.userId, title.trim(), content || '', noteColor);

    const note = db.prepare('SELECT * FROM notes WHERE id = ?').get(id);

    res.status(201).json(note);
  } catch (error) {
    console.error('Create note error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// PUT /api/notes/:id - Update a note
router.put('/:id', (req, res) => {
  try {
    const { title, content, color, is_pinned } = req.body;

    const existing = db.prepare(`
      SELECT * FROM notes 
      WHERE id = ? AND user_id = ?
    `).get(req.params.id, req.user.userId);

    if (!existing) {
      return res.status(404).json({ message: 'Note not found' });
    }

    const updatedTitle = title !== undefined ? title.trim() : existing.title;
    const updatedContent = content !== undefined ? content : existing.content;
    const updatedColor = color !== undefined ? color : existing.color;
    const updatedPinned = is_pinned !== undefined ? (is_pinned ? 1 : 0) : existing.is_pinned;

    if (updatedTitle === '') {
      return res.status(400).json({ message: 'Title cannot be empty' });
    }

    db.prepare(`
      UPDATE notes 
      SET title = ?, content = ?, color = ?, is_pinned = ?, updated_at = datetime('now')
      WHERE id = ? AND user_id = ?
    `).run(updatedTitle, updatedContent, updatedColor, updatedPinned, req.params.id, req.user.userId);

    const note = db.prepare('SELECT * FROM notes WHERE id = ?').get(req.params.id);

    res.json(note);
  } catch (error) {
    console.error('Update note error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// DELETE /api/notes/:id - Delete a note
router.delete('/:id', (req, res) => {
  try {
    const existing = db.prepare(`
      SELECT * FROM notes 
      WHERE id = ? AND user_id = ?
    `).get(req.params.id, req.user.userId);

    if (!existing) {
      return res.status(404).json({ message: 'Note not found' });
    }

    db.prepare('DELETE FROM notes WHERE id = ? AND user_id = ?')
      .run(req.params.id, req.user.userId);

    res.json({ message: 'Note deleted successfully' });
  } catch (error) {
    console.error('Delete note error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// PATCH /api/notes/:id/pin - Toggle pin status
router.patch('/:id/pin', (req, res) => {
  try {
    const note = db.prepare(`
      SELECT * FROM notes 
      WHERE id = ? AND user_id = ?
    `).get(req.params.id, req.user.userId);

    if (!note) {
      return res.status(404).json({ message: 'Note not found' });
    }

    const newPinned = note.is_pinned ? 0 : 1;

    db.prepare(`
      UPDATE notes SET is_pinned = ?, updated_at = datetime('now')
      WHERE id = ? AND user_id = ?
    `).run(newPinned, req.params.id, req.user.userId);

    const updated = db.prepare('SELECT * FROM notes WHERE id = ?').get(req.params.id);

    res.json(updated);
  } catch (error) {
    console.error('Toggle pin error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

module.exports = router;
