const express = require('express');
const { v4: uuidv4 } = require('uuid');
const db = require('../db');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

router.use(authMiddleware);

// GET /api/subjects - List all subjects
router.get('/', (req, res) => {
  try {
    const subjects = db.prepare(`
      SELECT * FROM subjects
      WHERE user_id = ?
      ORDER BY is_active DESC, name ASC
    `).all(req.user.userId);

    res.json(subjects);
  } catch (error) {
    console.error('Get subjects error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// GET /api/subjects/:id - Get a single subject
router.get('/:id', (req, res) => {
  try {
    const subject = db.prepare(`
      SELECT * FROM subjects
      WHERE id = ? AND user_id = ?
    `).get(req.params.id, req.user.userId);

    if (!subject) {
      return res.status(404).json({ message: 'Subject not found' });
    }

    res.json(subject);
  } catch (error) {
    console.error('Get subject error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// POST /api/subjects - Create a new subject
router.post('/', (req, res) => {
  try {
    const { name, description, teacher, color, schedule } = req.body;

    if (!name || name.trim() === '') {
      return res.status(400).json({ message: 'Name is required' });
    }

    const id = uuidv4();

    db.prepare(`
      INSERT INTO subjects (id, user_id, name, description, teacher, color, schedule)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(id, req.user.userId, name.trim(), description || '', teacher || '', color || '#2196f3', schedule || '');

    const subject = db.prepare('SELECT * FROM subjects WHERE id = ?').get(id);

    res.status(201).json(subject);
  } catch (error) {
    console.error('Create subject error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// PUT /api/subjects/:id - Update a subject
router.put('/:id', (req, res) => {
  try {
    const { name, description, teacher, color, schedule, is_active } = req.body;

    const existing = db.prepare(`
      SELECT * FROM subjects
      WHERE id = ? AND user_id = ?
    `).get(req.params.id, req.user.userId);

    if (!existing) {
      return res.status(404).json({ message: 'Subject not found' });
    }

    const updatedName = name !== undefined ? name.trim() : existing.name;
    const updatedDesc = description !== undefined ? description : existing.description;
    const updatedTeacher = teacher !== undefined ? teacher : existing.teacher;
    const updatedColor = color !== undefined ? color : existing.color;
    const updatedSchedule = schedule !== undefined ? schedule : existing.schedule;
    const updatedActive = is_active !== undefined ? (is_active ? 1 : 0) : existing.is_active;

    if (updatedName === '') {
      return res.status(400).json({ message: 'Name cannot be empty' });
    }

    db.prepare(`
      UPDATE subjects
      SET name = ?, description = ?, teacher = ?, color = ?, schedule = ?, is_active = ?, updated_at = datetime('now')
      WHERE id = ? AND user_id = ?
    `).run(updatedName, updatedDesc, updatedTeacher, updatedColor, updatedSchedule, updatedActive, req.params.id, req.user.userId);

    const subject = db.prepare('SELECT * FROM subjects WHERE id = ?').get(req.params.id);

    res.json(subject);
  } catch (error) {
    console.error('Update subject error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// DELETE /api/subjects/:id - Delete a subject
router.delete('/:id', (req, res) => {
  try {
    const existing = db.prepare(`
      SELECT * FROM subjects
      WHERE id = ? AND user_id = ?
    `).get(req.params.id, req.user.userId);

    if (!existing) {
      return res.status(404).json({ message: 'Subject not found' });
    }

    db.prepare('DELETE FROM subjects WHERE id = ? AND user_id = ?')
      .run(req.params.id, req.user.userId);

    res.json({ message: 'Subject deleted successfully' });
  } catch (error) {
    console.error('Delete subject error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// PATCH /api/subjects/:id/toggle - Toggle active status
router.patch('/:id/toggle', (req, res) => {
  try {
    const subject = db.prepare(`
      SELECT * FROM subjects
      WHERE id = ? AND user_id = ?
    `).get(req.params.id, req.user.userId);

    if (!subject) {
      return res.status(404).json({ message: 'Subject not found' });
    }

    const newActive = subject.is_active ? 0 : 1;

    db.prepare(`
      UPDATE subjects SET is_active = ?, updated_at = datetime('now')
      WHERE id = ? AND user_id = ?
    `).run(newActive, req.params.id, req.user.userId);

    const updated = db.prepare('SELECT * FROM subjects WHERE id = ?').get(req.params.id);

    res.json(updated);
  } catch (error) {
    console.error('Toggle subject error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

module.exports = router;
