-- Crear tabla usuarios
CREATE TABLE usuarios (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  contraseña VARCHAR(255) NOT NULL,
  rol VARCHAR(50) DEFAULT 'usuario',
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  activo BOOLEAN DEFAULT TRUE
);

-- Crear indice
CREATE INDEX idx_usuarios_email ON usuarios(email);

-- Insertar usuario admin (contraseña: Admin123!)
INSERT INTO usuarios (nombre, email, contraseña, rol) 
VALUES ('Admin', 'admin@sendcom.com', '$2a$10$eIXHhO4B8mVP0OZPJ9zZy.pO4OMSuQZ.sEqf3r7iZQgXQCGhMQm9.', 'super_usuario');

-- Verificar
SELECT * FROM usuarios;
