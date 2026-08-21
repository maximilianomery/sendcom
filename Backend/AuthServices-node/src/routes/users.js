const express = require('express');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const db = require('../db');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

const VALID_ROLES = ['alumno', 'profesor', 'administrativo', 'director', 'administrador', 'apoderado'];

// All user routes require authentication
router.use(authMiddleware);

// GET /api/users - List all users (admin only)
router.get('/', (req, res) => {
  try {
    if (req.user.role !== 'administrador' && req.user.role !== 'director') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const users = db.prepare(`
      SELECT id, email, name, role, created_at, last_login, is_active
      FROM users
      ORDER BY created_at DESC
    `).all();

    res.json(users);
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// GET /api/users/:id - Get a single user
router.get('/:id', (req, res) => {
  try {
    const user = db.prepare(`
      SELECT id, email, name, role, created_at, last_login, is_active
      FROM users WHERE id = ?
    `).get(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(user);
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// POST /api/users - Create a new user (admin only)
router.post('/', async (req, res) => {
  try {
    if (req.user.role !== 'administrador') {
      return res.status(403).json({ message: 'Only administrators can create users' });
    }

    const { email, password, name, role } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    if (password.length < 8) {
      return res.status(400).json({ message: 'Password must be at least 8 characters' });
    }

    const userRole = role && VALID_ROLES.includes(role) ? role : 'alumno';

    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existing) {
      return res.status(409).json({ message: 'User with this email already exists' });
    }

    const id = uuidv4();
    const passwordHash = await bcrypt.hash(password, 12);

    db.prepare(`
      INSERT INTO users (id, email, password_hash, name, role, is_email_verified, is_active)
      VALUES (?, ?, ?, ?, ?, 1, 1)
    `).run(id, email, passwordHash, name || '', userRole);

    const user = db.prepare('SELECT id, email, name, role, created_at, is_active FROM users WHERE id = ?').get(id);

    res.status(201).json(user);
  } catch (error) {
    console.error('Create user error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// PUT /api/users/:id - Update a user (admin only)
router.put('/:id', async (req, res) => {
  try {
    if (req.user.role !== 'administrador') {
      return res.status(403).json({ message: 'Only administrators can update users' });
    }

    const { email, password, name, role, is_active } = req.body;

    const existing = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);
    if (!existing) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Prevent removing last admin
    if (existing.role === 'administrador' && role && role !== 'administrador') {
      const adminCount = db.prepare('SELECT COUNT(*) as count FROM users WHERE role = ?').get('administrador');
      if (adminCount.count <= 1) {
        return res.status(400).json({ message: 'Cannot remove the last administrator' });
      }
    }

    const updatedEmail = email !== undefined ? email : existing.email;
    const updatedName = name !== undefined ? name : existing.name;
    const updatedRole = role !== undefined && VALID_ROLES.includes(role) ? role : existing.role;
    const updatedActive = is_active !== undefined ? (is_active ? 1 : 0) : existing.is_active;

    if (updatedEmail !== existing.email) {
      const emailTaken = db.prepare('SELECT id FROM users WHERE email = ? AND id != ?').get(updatedEmail, req.params.id);
      if (emailTaken) {
        return res.status(409).json({ message: 'Email already in use' });
      }
    }

    if (password && password.length >= 8) {
      const passwordHash = await bcrypt.hash(password, 12);
      db.prepare(`
        UPDATE users SET email = ?, password_hash = ?, name = ?, role = ?, is_active = ?
        WHERE id = ?
      `).run(updatedEmail, passwordHash, updatedName, updatedRole, updatedActive, req.params.id);
    } else {
      db.prepare(`
        UPDATE users SET email = ?, name = ?, role = ?, is_active = ?
        WHERE id = ?
      `).run(updatedEmail, updatedName, updatedRole, updatedActive, req.params.id);
    }

    const user = db.prepare('SELECT id, email, name, role, created_at, last_login, is_active FROM users WHERE id = ?').get(req.params.id);

    res.json(user);
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// DELETE /api/users/:id - Delete a user (admin only)
router.delete('/:id', (req, res) => {
  try {
    if (req.user.role !== 'administrador') {
      return res.status(403).json({ message: 'Only administrators can delete users' });
    }

    if (req.params.id === req.user.userId) {
      return res.status(400).json({ message: 'Cannot delete yourself' });
    }

    const existing = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);
    if (!existing) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (existing.role === 'administrador') {
      const adminCount = db.prepare('SELECT COUNT(*) as count FROM users WHERE role = ?').get('administrador');
      if (adminCount.count <= 1) {
        return res.status(400).json({ message: 'Cannot delete the last administrator' });
      }
    }

    db.prepare('DELETE FROM users WHERE id = ?').run(req.params.id);

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// PATCH /api/users/:id/toggle - Toggle active status
router.patch('/:id/toggle', (req, res) => {
  try {
    if (req.user.role !== 'administrador') {
      return res.status(403).json({ message: 'Only administrators can toggle users' });
    }

    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.id === req.user.userId) {
      return res.status(400).json({ message: 'Cannot deactivate yourself' });
    }

    const newActive = user.is_active ? 0 : 1;

    db.prepare('UPDATE users SET is_active = ? WHERE id = ?').run(newActive, user.id);

    const updated = db.prepare('SELECT id, email, name, role, created_at, last_login, is_active FROM users WHERE id = ?').get(user.id);

    res.json(updated);
  } catch (error) {
    console.error('Toggle user error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

module.exports = router;
