const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const db = require('../db');
const { authMiddleware, JWT_SECRET } = require('../middleware/auth');

const router = express.Router();

const ACCESS_TOKEN_EXPIRY = '15m';
const ACCESS_TOKEN_EXPIRY_SECONDS = 15 * 60;
const REFRESH_TOKEN_EXPIRY_DAYS = 7;

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { email, password, confirmPassword } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({ message: 'Passwords do not match' });
    }

    if (password.length < 8) {
      return res.status(400).json({ message: 'Password must be at least 8 characters' });
    }

    if (!/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/\d/.test(password) || !/[@$!%*?&]/.test(password)) {
      return res.status(400).json({ message: 'Password must contain uppercase, lowercase, number and special character' });
    }

    const existingUser = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existingUser) {
      return res.status(409).json({ message: 'User with this email already exists' });
    }

    const id = uuidv4();
    const passwordHash = await bcrypt.hash(password, 12);
    const verificationToken = uuidv4();

    db.prepare(`
      INSERT INTO users (id, email, password_hash, is_email_verified, email_verification_token)
      VALUES (?, ?, ?, 1, ?)
    `).run(id, email, passwordHash, verificationToken);

    res.status(201).json({
      message: 'User registered successfully',
      email: email,
      userId: id
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    if (!user.is_active) {
      return res.status(403).json({ message: 'Account is disabled' });
    }

    const validPassword = await bcrypt.compare(password, user.password_hash);
    if (!validPassword) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const accessToken = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: ACCESS_TOKEN_EXPIRY }
    );

    const refreshToken = uuidv4();
    const refreshTokenExpiry = new Date(Date.now() + REFRESH_TOKEN_EXPIRY_DAYS * 24 * 60 * 60 * 1000).toISOString();

    db.prepare(`
      UPDATE users SET refresh_token = ?, refresh_token_expiry = ?, last_login = datetime('now')
      WHERE id = ?
    `).run(refreshToken, refreshTokenExpiry, user.id);

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      maxAge: REFRESH_TOKEN_EXPIRY_DAYS * 24 * 60 * 60 * 1000
    });

    res.json({
      accessToken,
      refreshToken,
      expiresIn: ACCESS_TOKEN_EXPIRY_SECONDS,
      tokenType: 'Bearer',
      userInfo: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// POST /api/auth/refresh
router.post('/refresh', (req, res) => {
  try {
    const refreshToken = req.cookies?.refreshToken || req.body?.refreshToken;

    if (!refreshToken) {
      return res.status(401).json({ message: 'No refresh token provided' });
    }

    const user = db.prepare('SELECT * FROM users WHERE refresh_token = ?').get(refreshToken);
    if (!user) {
      return res.status(401).json({ message: 'Invalid refresh token' });
    }

    if (user.refresh_token_expiry && new Date(user.refresh_token_expiry) < new Date()) {
      db.prepare('UPDATE users SET refresh_token = NULL, refresh_token_expiry = NULL WHERE id = ?').run(user.id);
      return res.status(401).json({ message: 'Refresh token expired' });
    }

    const accessToken = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: ACCESS_TOKEN_EXPIRY }
    );

    res.json({
      accessToken,
      expiresIn: ACCESS_TOKEN_EXPIRY_SECONDS
    });
  } catch (error) {
    console.error('Refresh error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// GET /api/auth/me
router.get('/me', authMiddleware, (req, res) => {
  try {
    const user = db.prepare('SELECT id, email, name, role, created_at, last_login, is_active FROM users WHERE id = ?').get(req.user.userId);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      createdAt: user.created_at,
      lastLogin: user.last_login,
      isActive: user.is_active
    });
  } catch (error) {
    console.error('Me error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// POST /api/auth/logout
router.post('/logout', authMiddleware, (req, res) => {
  try {
    db.prepare('UPDATE users SET refresh_token = NULL, refresh_token_expiry = NULL WHERE id = ?').run(req.user.userId);

    res.clearCookie('refreshToken');
    res.json({ message: 'Logged out successfully' });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// POST /api/auth/verify-email
router.post('/verify-email', (req, res) => {
  try {
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({ message: 'Token is required' });
    }

    const user = db.prepare('SELECT * FROM users WHERE email_verification_token = ?').get(token);
    if (!user) {
      return res.status(400).json({ message: 'Invalid verification token' });
    }

    db.prepare(`
      UPDATE users SET is_email_verified = 1, email_verification_token = NULL WHERE id = ?
    `).run(user.id);

    res.json({ message: 'Email verified successfully' });
  } catch (error) {
    console.error('Verify email error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// POST /api/auth/forgot-password
router.post('/forgot-password', (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }

    const user = db.prepare('SELECT id FROM users WHERE email = ?').get(email);

    // Always return success to prevent email enumeration
    res.json({ message: 'If the email exists, a reset link has been sent' });

    if (user) {
      const resetToken = uuidv4();
      const resetExpiry = new Date(Date.now() + 60 * 60 * 1000).toISOString();

      db.prepare(`
        UPDATE users SET password_reset_token = ?, password_reset_token_expiry = ? WHERE id = ?
      `).run(resetToken, resetExpiry, user.id);

      console.log(`[Password Reset] Token for ${email}: ${resetToken}`);
    }
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// POST /api/auth/reset-password
router.post('/reset-password', async (req, res) => {
  try {
    const { token, newPassword, confirmPassword } = req.body;

    if (!token || !newPassword) {
      return res.status(400).json({ message: 'Token and new password are required' });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({ message: 'Passwords do not match' });
    }

    const user = db.prepare('SELECT * FROM users WHERE password_reset_token = ?').get(token);
    if (!user) {
      return res.status(400).json({ message: 'Invalid reset token' });
    }

    if (user.password_reset_token_expiry && new Date(user.password_reset_token_expiry) < new Date()) {
      return res.status(400).json({ message: 'Reset token expired' });
    }

    const passwordHash = await bcrypt.hash(newPassword, 12);

    db.prepare(`
      UPDATE users SET password_hash = ?, password_reset_token = NULL, password_reset_token_expiry = NULL
      WHERE id = ?
    `).run(passwordHash, user.id);

    res.json({ message: 'Password reset successfully' });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// POST /api/auth/resend-verification
router.post('/resend-verification', (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }

    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.is_email_verified) {
      return res.status(400).json({ message: 'Email already verified' });
    }

    const verificationToken = uuidv4();
    db.prepare('UPDATE users SET email_verification_token = ? WHERE id = ?').run(verificationToken, user.id);

    console.log(`[Email Verification] Token for ${email}: ${verificationToken}`);

    res.json({ message: 'Verification email sent' });
  } catch (error) {
    console.error('Resend verification error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

module.exports = router;
