# CONFIGURACIÓN DE POSTGRESQL - PASO A PASO

## IMPORTANTE: Lee esto primero

El error que ves es porque PostgreSQL no está configurado correctamente.

---

## PASO 1: Verificar que PostgreSQL está instalado

### En Windows:
1. Abre **PowerShell como Administrador**
2. Ejecuta:
```powershell
psql --version
```

Si no da error, PostgreSQL está instalado.
Si da "no se reconoce", descargalo de: https://www.postgresql.org/download/windows/

---

## PASO 2: Iniciar PostgreSQL

### En Windows:
1. Abre **Services** (servicios.msc)
2. Busca "postgresql-x64-14" (o el número de tu versión)
3. Si no está corriendo, haz clic derecho → **Start**

O en PowerShell:
```powershell
pg_ctl -D "C:\Program Files\PostgreSQL\14\data" start
```

---

## PASO 3: Crear la Base de Datos

1. Abre PowerShell como Administrador
2. Conectate a PostgreSQL:
```powershell
psql -U postgres -h localhost
```

3. Ingresa tu contraseña (la que configuraste en la instalación)

4. Si todo está bien, ves el prompt: `postgres=#`

5. Copia y pega esto:
```sql
CREATE DATABASE sendcom_db;
```

6. Luego:
```sql
\c sendcom_db
```

7. Crea la tabla:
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
```

8. Crea el índice:
```sql
CREATE INDEX idx_usuarios_email ON usuarios(email);
```

9. Verifica que todo está bien:
```sql
\dt
```

Deberías ver la tabla `usuarios`

10. Salir:
```sql
\q
```

---

## PASO 4: Verificar la Contraseña en .env

Abre el archivo: `backend\.env`

```
DB_USER=postgres
DB_PASSWORD=postgres
DB_HOST=localhost
DB_PORT=5432
DB_NAME=sendcom_db
SERVER_PORT=5000
NODE_ENV=development
```

**IMPORTANTE**: `DB_PASSWORD` debe ser la contraseña que ingresaste al instalar PostgreSQL.

Si la olvidaste, puedes:
- Reinstalar PostgreSQL
- O cambiarla en pgAdmin

---

## PASO 5: Iniciar el Backend

Abre una nueva Terminal y ejecuta:

```powershell
cd C:\Users\marti\sendcom\sendcomv1\Frontend\backend
node server.js
```

Deberías ver:
```
Conectado a PostgreSQL: ...
Tablas verificadas/creadas exitosamente
Usuario admin creado exitosamente
Servidor ejecutándose en http://localhost:5000
```

Si ves el error de autenticación:
- Verifica que PostgreSQL está corriendo (Services)
- Verifica la contraseña en `.env`
- Intenta conectarte manualmente con `psql`

---

## PASO 6: Iniciar el Frontend

Abre OTRA Terminal y ejecuta:

```powershell
cd C:\Users\marti\sendcom\sendcomv1\Frontend\sendcom-react
npm run dev
```

Deberías ver:
```
VITE ready in ... ms
Local: http://localhost:5173
```

---

## PASO 7: Probar en el Navegador

Abre: `http://localhost:5173`

Deberías ver la página principal con botones:
- 🔐 Iniciar Sesión
- ✏️ Registrarse

Prueba con:
- Email: `admin@sendcom.com`
- Contraseña: `Admin123!`

---

## SOLUCIÓN DE PROBLEMAS

### Error: "la autentificación password falló para el usuario 'postgres'"
**Causa**: Contraseña incorrecta en `.env` o PostgreSQL no está corriendo
**Solución**:
1. Verifica que PostgreSQL está en Services → Running
2. Verifica la contraseña en `.env`
3. Prueba conectando manualmente: `psql -U postgres`

### Error: "could not connect to server"
**Causa**: PostgreSQL no está corriendo
**Solución**: Abre Services (servicios.msc) e inicia postgresql

### Error: "database sendcom_db does not exist"
**Causa**: No creaste la base de datos
**Solución**: Crea la BD manualmente con los comandos SQL arriba

### Página en blanco o errores en la consola
**Causa**: Backend no está corriendo o tiene errores
**Solución**:
1. Verifica que backend está corriendo en puerto 5000
2. Revisa los logs en la terminal del backend
3. Limpia cookies del navegador (Ctrl + Shift + Delete)

---

## ¿Aún no funciona?

Verifica el orden correcto:

1. ✅ PostgreSQL corriendo (Services)
2. ✅ BD `sendcom_db` creada
3. ✅ Tabla `usuarios` creada
4. ✅ `.env` con contraseña correcta
5. ✅ Backend corriendo en puerto 5000
6. ✅ Frontend corriendo en puerto 5173
7. ✅ Navegador en http://localhost:5173

---

¡Si todo funciona, deberías ver la página de inicio con botones de login! 🎉
