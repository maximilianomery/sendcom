# SendCom - Sistema de Autenticación Completo

## Instrucciones de Instalación y Configuración

### 1. Configurar PostgreSQL

#### En Windows (usando PostgreSQL 14+):

1. **Instalar PostgreSQL** (si aún no lo tienes):
   - Descargar de: https://www.postgresql.org/download/windows/
   - Durante la instalación, anota la contraseña del usuario `postgres`
   - Puerto por defecto: 5432

2. **Crear la base de datos**:
   - Abre pgAdmin (incluido con PostgreSQL)
   - O abre PowerShell y ejecuta:
   ```powershell
   psql -U postgres
   ```

3. **Ejecutar los comandos SQL**:
   ```sql
   CREATE DATABASE sendcom_db;
   ```

   Luego conectarse a la BD:
   ```sql
   \c sendcom_db
   ```

   Y crear la tabla:
   ```sql
   CREATE TABLE usuarios (
     id SERIAL PRIMARY KEY,
     nombre VARCHAR(100) NOT NULL,
     email VARCHAR(100) UNIQUE NOT NULL,
     contraseña VARCHAR(255) NOT NULL,
     rol VARCHAR(50) DEFAULT 'usuario',
     fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
     activo BOOLEAN DEFAULT TRUE
   );
   
   CREATE INDEX idx_usuarios_email ON usuarios(email);
   ```

   Salir:
   ```sql
   \q
   ```

### 2. Configurar Variables de Entorno

#### Backend (`backend/.env`):
```
DB_USER=postgres
DB_PASSWORD=tu_contraseña_postgresql
DB_HOST=localhost
DB_PORT=5432
DB_NAME=sendcom_db
SERVER_PORT=5000
NODE_ENV=development
```

### 3. Instalar y Ejecutar el Backend

```powershell
cd c:\Users\marti\sendcom\sendcomv1\Frontend\backend
npm install
npm start
```

El backend estará disponible en: `http://localhost:5000`

El usuario admin se creará automáticamente:
- **Email**: admin@sendcom.com
- **Contraseña**: Admin123!
- **Rol**: super_usuario

### 4. Instalar y Ejecutar el Frontend

```powershell
cd c:\Users\marti\sendcom\sendcomv1\Frontend\sendcom-react
npm install
npm run dev
```

El frontend estará disponible en: `http://localhost:5173`

## Características Implementadas

✅ **Autenticación completa**:
- Login con email y contraseña
- Registro de nuevos usuarios
- Sesiones persistentes

✅ **Sistema de roles**:
- Usuario regular
- Super usuario (admin)

✅ **Dashboard personalizado**:
- Información de usuario
- Área de administración (solo para super usuarios)
- Botón de desconectar

✅ **Seguridad**:
- Contraseñas hasheadas con bcryptjs
- Sesiones con express-session
- Validación de entrada en servidor

## Endpoints de API

### Autenticación

- **POST** `/api/auth/registro` - Registrar nuevo usuario
- **POST** `/api/auth/login` - Iniciar sesión
- **GET** `/api/auth/usuario` - Obtener usuario actual
- **POST** `/api/auth/logout` - Cerrar sesión
- **GET** `/api/auth/verificar` - Verificar autenticación

## Estructura de Carpetas

```
Frontend/
├── backend/
│   ├── server.js
│   ├── db.js
│   ├── .env
│   ├── setup.sql
│   └── routes/
│       └── auth.js
│
└── sendcom-react/
    ├── src/
    │   ├── App.jsx
    │   ├── App.css
    │   ├── components/
    │   │   ├── Menu.jsx
    │   │   └── ProtectedRoute.jsx
    │   └── pages/
    │       ├── Home.jsx
    │       ├── Login.jsx
    │       ├── Registro.jsx
    │       ├── Dashboard.jsx
    │       └── [estilos CSS]
    └── package.json
```

## Troubleshooting

### Error: Cannot connect to PostgreSQL
- Verificar que PostgreSQL está corriendo
- Verificar credenciales en `.env`
- Verificar puerto 5432 está disponible

### Error: CORS
- Asegurar que el backend tiene CORS habilitado
- Verificar que el frontend hace requests a `http://localhost:5000`

### Usuario admin no se crea
- Ejecutar manualmente el script setup.sql
- Verificar permisos en la BD

## Proximas mejoras sugeridas

- [ ] Recuperación de contraseña
- [ ] Verificación de email
- [ ] Autenticación con Google/GitHub
- [ ] Dashboard mejorado con más funcionalidades
- [ ] Panel de administración para gestionar usuarios
