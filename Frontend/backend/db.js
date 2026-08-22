const { Pool } = require('pg');
require('dotenv').config();

const poolConfig = {
  user: process.env.DB_USER || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'sendcom_db',
};

// Solo agregar password si está configurada
if (process.env.DB_PASSWORD && process.env.DB_PASSWORD.trim()) {
  poolConfig.password = process.env.DB_PASSWORD;
}

const pool = new Pool(poolConfig);

// Funcion para crear la tabla de usuarios
const createTablesIfNotExist = async () => {
  const query = `
    CREATE TABLE IF NOT EXISTS usuarios (
      id SERIAL PRIMARY KEY,
      nombre VARCHAR(100) NOT NULL,
      email VARCHAR(100) UNIQUE NOT NULL,
      contrasena VARCHAR(255) NOT NULL,
      rol VARCHAR(50) DEFAULT 'usuario',
      fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      activo BOOLEAN DEFAULT TRUE
    );

    CREATE INDEX IF NOT EXISTS idx_usuarios_email ON usuarios(email);
  `;

  // Migración: renombrar columna antigua "contraseña" (identificador no ASCII) si existe
  const renameColumn = `
    DO $$
    BEGIN
      ALTER TABLE usuarios RENAME COLUMN "contraseña" TO contrasena;
    EXCEPTION
      WHEN undefined_column THEN NULL;
    END $$;
  `;

  try {
    await pool.query(query);
    await pool.query(renameColumn);
    console.log('Tablas verificadas/creadas exitosamente');
  } catch (err) {
    console.error('Error al crear tablas:', err);
  }
};

// Funcion para crear usuario admin si existe configuración por entorno
const createAdminUser = async () => {
  const bcrypt = require('bcryptjs');
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!adminEmail || !adminPassword) {
    console.log('ADMIN_EMAIL/ADMIN_PASSWORD no configuradas: no se crea usuario admin');
    return;
  }

  try {
    const result = await pool.query('SELECT * FROM usuarios WHERE email = $1', [adminEmail]);

    if (result.rows.length === 0) {
      const hashedPassword = await bcrypt.hash(adminPassword, 10);
      await pool.query(
        'INSERT INTO usuarios (nombre, email, contrasena, rol) VALUES ($1, $2, $3, $4)',
        [process.env.ADMIN_NAME || 'Admin', adminEmail, hashedPassword, 'super_usuario']
      );
      console.log(`Usuario admin creado: ${adminEmail}`);
    }
  } catch (err) {
    console.error('Error al crear usuario admin:', err);
  }
};

module.exports = { pool, createTablesIfNotExist, createAdminUser };
