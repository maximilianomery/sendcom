-- Ejecuta este archivo en psql para configurar SendCom
-- psql -U postgres -f setup.sql

-- 1. Crear base de datos
CREATE DATABASE sendcom_db;

-- 2. Conectarse a la BD
\c sendcom_db

-- 3. Crear tabla usuarios
CREATE TABLE IF NOT EXISTS usuarios (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  contrasena VARCHAR(255) NOT NULL,
  rol VARCHAR(50) DEFAULT 'usuario',
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  activo BOOLEAN DEFAULT TRUE
);

-- 4. Crear índice
CREATE INDEX IF NOT EXISTS idx_usuarios_email ON usuarios(email);

-- 5. El usuario admin se crea automáticamente por la aplicación
--    (variables de entorno ADMIN_EMAIL / ADMIN_PASSWORD)

-- Verificar
SELECT * FROM usuarios;
