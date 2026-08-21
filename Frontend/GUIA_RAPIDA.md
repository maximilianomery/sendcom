# 🎯 GUÍA RÁPIDA DE INSTALACIÓN - SendCom

## PASO 1: Configurar PostgreSQL en Windows

### Opción A: Instalar PostgreSQL (si no lo tienes)
1. Descargar desde: https://www.postgresql.org/download/windows/
2. Ejecutar el instalador
3. **IMPORTANTE**: Anota la contraseña que ingreses para el usuario `postgres`
4. El puerto será `5432` (por defecto)

### Opción B: Usar PostgreSQL existente
Si ya tienes PostgreSQL instalado, necesitas la contraseña del usuario `postgres`

---

## PASO 2: Crear la Base de Datos

1. Abre una nueva Terminal (PowerShell) como Administrador
2. Conecta a PostgreSQL:
```powershell
psql -U postgres
```
Cuando te pida la contraseña, ingresa la que configuraste en la instalación

3. Copia y pega estos comandos (uno por uno):
```sql
CREATE DATABASE sendcom_db;
```

4. Conectarse a la nueva BD:
```sql
\c sendcom_db
```

5. Crear la tabla de usuarios:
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

6. Salir:
```sql
\q
```

---

## PASO 3: Configurar las Variables de Entorno

Edita el archivo: `Frontend/backend/.env`

Reemplaza la línea `DB_PASSWORD=postgres` con tu contraseña:

```
DB_USER=postgres
DB_PASSWORD=TU_CONTRASEÑA_AQUI
DB_HOST=localhost
DB_PORT=5432
DB_NAME=sendcom_db
SERVER_PORT=5000
NODE_ENV=development
```

💡 Si usaste contraseña `postgres`, déjalo como está

---

## PASO 4: Iniciar el Proyecto

### Opción A: Automático (recomendado)
```powershell
cd c:\Users\marti\sendcom\sendcomv1\Frontend
.\iniciar.bat
```

### Opción B: Manual (2 terminales)

**Terminal 1 - Backend:**
```powershell
cd c:\Users\marti\sendcom\sendcomv1\Frontend\backend
node server.js
```

Deberías ver:
```
Conectado a PostgreSQL: ...
Tablas verificadas/creadas exitosamente
Usuario admin creado exitosamente
Servidor ejecutándose en http://localhost:5000
```

**Terminal 2 - Frontend:**
```powershell
cd c:\Users\marti\sendcom\sendcomv1\Frontend\sendcom-react
npm run dev
```

Deberías ver:
```
VITE ready in ... ms
Local: http://localhost:5173
```

---

## ✅ Verificar que todo funciona

1. Abre navegador: `http://localhost:5173`
2. Verás botones **"Iniciar Sesión"** y **"Registrarse"**
3. Prueba con el admin:
   - **Email**: `admin@sendcom.com`
   - **Contraseña**: `Admin123!`

4. Deberías ver el Dashboard con tu información

---

## 🆘 Solucionar Problemas

### Error: "error: password authentication failed"
- La contraseña en `.env` no coincide con tu PostgreSQL
- Verifica que escribiste bien en `.env`
- Prueba conectándote a PostgreSQL directamente:
  ```powershell
  psql -U postgres -h localhost
  ```

### Error: "Cannot connect to localhost:5432"
- PostgreSQL no está ejecutándose
- En Windows, abre Services (services.msc) y busca "postgresql"
- O reinicia PostgreSQL desde pgAdmin

### El frontend no carga
- Verifica que el backend está corriendo en puerto 5000
- Verifica que el frontend está corriendo en puerto 5173
- Limpia el navegador (Ctrl + Shift + R)

### Error: "No autenticado"
- Las cookies de sesión no se guardan
- Asegúrate de estar usando los puertos correctos (5000 y 5173)
- Limpia cookies del navegador

---

## 📝 Credenciales Iniciales

**Usuarios Admin:**
- Email: `admin@sendcom.com`
- Contraseña: `Admin123!`
- Rol: Super Usuario

**Puedes crear más usuarios:**
- Haz clic en "Registrarse"
- Completa el formulario
- Automáticamente tendrán rol "usuario"

---

## 🎨 Características

✅ Autenticación completa con sesiones
✅ Registro de nuevos usuarios
✅ Dashboard personalizado
✅ Botón desconectar funcional
✅ Roles de usuario (admin y usuario)
✅ Diseño moderno y responsivo
✅ Validación en servidor y cliente

---

¿Preguntas o problemas? Revisa los logs en la consola para más detalles del error.
