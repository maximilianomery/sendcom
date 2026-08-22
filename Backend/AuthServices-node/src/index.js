require('dotenv').config();

const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const path = require('path');
const fs = require('fs');

const corsOrigins = (process.env.CORS_ORIGIN || 'http://localhost:4321,http://localhost:5173,http://localhost:3000,http://localhost:4200')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);
const authRoutes = require('./routes/auth');
const notesRoutes = require('./routes/notes');
const subjectsRoutes = require('./routes/subjects');
const usersRoutes = require('./routes/users');

const app = express();
const PORT = process.env.PORT || 5169;

// Ensure data directory exists
const dataDir = path.join(__dirname, '..', 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// Middleware
app.use(cors({
  origin: corsOrigins,
  credentials: true
}));
app.use(express.json());
app.use(cookieParser());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/notes', notesRoutes);
app.use('/api/subjects', subjectsRoutes);
app.use('/api/users', usersRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ message: 'Internal server error' });
});

// Start server
app.listen(PORT, () => {
  console.log(`Auth Services running on http://localhost:${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/health`);
});
