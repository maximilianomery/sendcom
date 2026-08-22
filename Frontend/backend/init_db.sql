-- Crear tabla usuarios
CREATE TABLE usuarios (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  contrasena VARCHAR(255) NOT NULL,
  rol VARCHAR(50) DEFAULT 'usuario',
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  activo BOOLEAN DEFAULT TRUE
);

-- Crear indice
CREATE INDEX idx_usuarios_email ON usuarios(email);

-- Nota: el usuario admin se crea automáticamente por la aplicación
-- (variables de entorno ADMIN_EMAIL / ADMIN_PASSWORD), no insertarlo aquí.

-- Verificar
SELECT * FROM usuarios;
