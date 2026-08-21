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
  contraseña VARCHAR(255) NOT NULL,
  rol VARCHAR(50) DEFAULT 'usuario',
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  activo BOOLEAN DEFAULT TRUE
);

-- 4. Crear índice
CREATE INDEX IF NOT EXISTS idx_usuarios_email ON usuarios(email);

-- 5. Insertar admin
INSERT INTO usuarios (nombre, email, contraseña, rol) VALUES 
('Admin', 'admin@sendcom.com', '$2a$10$eIXHhO4B8mVP0OZPJ9zZy.pO4OMSuQZ.sEqf3r7iZQgXQCGhMQm9.', 'super_usuario')
ON CONFLICT (email) DO NOTHING;

-- Verificar
SELECT * FROM usuarios;
