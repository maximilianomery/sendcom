const express = require('express');
const cors = require('cors');
const session = require('express-session');
require('dotenv').config();
const { pool, createTablesIfNotExist, createAdminUser } = require('./db');
const authRoutes = require('./routes/auth');
const contactRoutes = require('./routes/contact');

const SESSION_SECRET = process.env.SESSION_SECRET;
if (!SESSION_SECRET || SESSION_SECRET.length < 32) {
  console.error('ERROR: SESSION_SECRET no está configurada o es demasiado corta (mínimo 32 caracteres). Configúrala en el archivo .env.');
  process.exit(1);
}

const corsOrigins = (process.env.CORS_ORIGINS || 'http://localhost:5173,http://localhost:4321,http://localhost:3000,http://localhost:4200')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

const app = express();
const PORT = process.env.SERVER_PORT || 5000;

// Middleware
app.use(cors({
  origin: corsOrigins,
  credentials: true
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// Configurar sesiones
if (process.env.NODE_ENV === 'production') {
  console.warn('ADVERTENCIA: express-session está usando MemoryStore, no apto para producción. Usa un store persistente (p. ej. connect-redis).');
}
app.use(session({
  secret: SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production' && process.env.COOKIE_SECURE !== 'false',
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 24 * 60 * 60 * 1000 // 24 horas
  }
}));

// Rutas
app.use('/api/auth', authRoutes);
app.use('/api/contact', contactRoutes);

// Ruta de prueba
app.get('/api/salud', (req, res) => {
  res.json({ mensaje: 'Servidor funcionando correctamente' });
});

// Inicializar base de datos
const inicializarDB = async () => {
  try {
    // Prueba la conexión
    const result = await pool.query('SELECT NOW()');
    console.log('Conectado a PostgreSQL:', result.rows[0]);
    
    // Crear tablas
    await createTablesIfNotExist();
    
    // Crear usuario admin
    await createAdminUser();
  } catch (err) {
    console.error('Error al inicializar base de datos:', err);
    process.exit(1);
  }
};

// Iniciar servidor
const iniciarServidor = async () => {
  await inicializarDB();
  
  app.listen(PORT, () => {
    console.log(`Servidor ejecutándose en http://localhost:${PORT}`);
  });
};

iniciarServidor();

module.exports = app;
