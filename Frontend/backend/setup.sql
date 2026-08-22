-- Crear base de datos SendCom
CREATE DATABASE sendcom_db;

-- Conectarse a la base de datos (en psql: \c sendcom_db)

-- Crear tabla de usuarios
CREATE TABLE usuarios (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  contrasena VARCHAR(255) NOT NULL,
  rol VARCHAR(50) DEFAULT 'usuario',
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  activo BOOLEAN DEFAULT TRUE
);

-- Crear índice en email para búsquedas rápidas
CREATE INDEX idx_usuarios_email ON usuarios(email);

-- El backend creará automáticamente el usuario admin con:
-- Email: admin@sendcom.com
-- Contraseña: Admin123!
-- Rol: super_usuario
