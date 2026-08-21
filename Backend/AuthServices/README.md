# 🔐 AuthServices - Sistema de Autenticación Seguro

Un servicio de autenticación **enterprise-grade** con las mejores prácticas de seguridad. Soporta **PostgreSQL** y **MongoDB**, con **JWT** y **Refresh Tokens**.

## 🎯 Características Principales

### Seguridad
- ✅ **Argon2** para hash de contraseñas (algoritmo de más alto nivel)
- ✅ **JWT (JSON Web Tokens)** para acceso seguro
- ✅ **Refresh Tokens** de 7 días para renovar sesiones
- ✅ **Validación de contraseñas** robusta (mayúsculas, minúsculas, números, caracteres especiales)
- ✅ **CORS** configurado
- ✅ **HTTPS** obligatorio en producción
- ✅ **Rate limiting** listo para implementar

### Escalabilidad
- ✅ **Base de datos agnóstica**: PostgreSQL o MongoDB via configuración
- ✅ **Repositorio pattern** para flexibilidad
- ✅ **Inyección de dependencias** moderna
- ✅ **Migraciones automáticas** para PostgreSQL
- ✅ **Índices optimizados** en ambas bases de datos

### Developer Experience
- ✅ **Swagger/OpenAPI** documentación automática
- ✅ **Comentarios XML** completos
- ✅ **Manejo robusto de errores** centralizado
- ✅ **Logging** integrado
- ✅ **Endpoint de health check**

---

## 📋 Endpoints

### 1. **POST** `/api/auth/register`
Registra un nuevo usuario.

**Request:**
```json
{
  "email": "usuario@example.com",
  "password": "SecurePass123!",
  "confirmPassword": "SecurePass123!"
}
```

**Response (200):**
```json
{
  "accessToken": "eyJhbGc...",
  "refreshToken": "base64encodedtoken...",
  "expiresIn": 900,
  "tokenType": "Bearer",
  "user": {
    "id": "userid",
    "email": "usuario@example.com",
    "createdAt": "2025-12-30T10:30:00Z"
  }
}
```

**Errores:**
- `400`: Email inválido o ya existe
- `500`: Error del servidor

---

### 2. **POST** `/api/auth/login`
Autentica un usuario.

**Request:**
```json
{
  "email": "usuario@example.com",
  "password": "SecurePass123!"
}
```

**Response (200):** (mismo que registro)

**Errores:**
- `400`: Credenciales inválidas
- `500`: Error del servidor

---

### 3. **POST** `/api/auth/refresh-token`
Genera un nuevo JWT usando el Refresh Token.

**Request:**
```json
{
  "userId": "userid",
  "refreshToken": "base64encodedtoken..."
}
```

**Response (200):**
```json
{
  "accessToken": "eyJhbGc...",
  "refreshToken": "newbase64encodedtoken...",
  "expiresIn": 900,
  "tokenType": "Bearer",
  "user": {...}
}
```

**Errores:**
- `400`: Refresh token inválido o expirado
- `401`: Token expirado
- `500`: Error del servidor

---

### 4. **POST** `/api/auth/logout`
Cierra la sesión invalidando el Refresh Token.

**Headers:**
```
Authorization: Bearer {accessToken}
```

**Response (200):**
```json
{
  "message": "Sesión cerrada exitosamente"
}
```

**Errores:**
- `401`: No autorizado (sin token)
- `500`: Error del servidor

---

### 5. **GET** `/api/auth/me`
Obtiene información del usuario autenticado.

**Headers:**
```
Authorization: Bearer {accessToken}
```

**Response (200):**
```json
{
  "userId": "userid",
  "email": "usuario@example.com",
  "timestamp": "2025-12-30T10:35:00Z"
}
```

**Errores:**
- `401`: No autorizado

---

### 6. **GET** `/health`
Health check del servicio.

**Response (200):**
```json
{
  "status": "healthy",
  "timestamp": "2025-12-30T10:35:00Z"
}
```

---

## 🚀 Instalación y Configuración

### 1. **Requisitos Previos**
- .NET 10.0 SDK
- PostgreSQL 13+ O MongoDB 5+
- Node.js (opcional, para front-end)

### 2. **Variables de Entorno**

**appsettings.json** (producción):
```json
{
  "Database": {
    "Type": "postgresql",  // o "mongodb"
    "MongoDatabaseName": "AuthDb"
  },
  "ConnectionStrings": {
    "PostgresConnection": "Host=localhost;Port=5432;Database=authdb;Username=postgres;Password=YourPassword",
    "MongoConnection": "mongodb://localhost:27017"
  },
  "Jwt": {
    "Secret": "your-super-secret-key-with-at-least-32-characters-for-hs256",
    "Issuer": "AuthServices",
    "Audience": "AuthServicesClients",
    "ExpirationMinutes": 15
  },
  "RefreshToken": {
    "ExpirationDays": 7
  }
}
```

### 3. **Iniciar con PostgreSQL**

```bash
# Restaurar paquetes
dotnet restore

# Crear migración (primera vez)
dotnet ef migrations add InitialCreate

# Aplicar migraciones (automático al iniciar)
dotnet run
```

### 4. **Iniciar con MongoDB**

Cambiar en `appsettings.json`:
```json
{
  "Database": {
    "Type": "mongodb"
  }
}
```

Luego iniciar:
```bash
dotnet run
```

---

## 📊 Estructura del Proyecto

```
AuthServices/
├── Controllers/           # Endpoints de la API
│   └── AuthController.cs
├── Services/             # Lógica de negocio
│   └── AuthService.cs
├── Repositories/         # Acceso a datos (agnóstico de BD)
│   ├── IUserRepository.cs
│   ├── UserRepositoryPostgres.cs
│   └── UserRepositoryMongo.cs
├── Models/              # Modelos de dominio
│   └── User.cs
├── DTOs/                # Data Transfer Objects
│   ├── LoginRequestDto.cs
│   ├── RegisterRequestDto.cs
│   ├── RefreshTokenRequestDto.cs
│   └── AuthResponseDto.cs
├── Database/            # Contexto y configuración BD
│   └── AuthDbContext.cs
├── Exceptions/          # Excepciones personalizadas
│   └── AuthExceptions.cs
├── Middleware/          # Middleware personalizado
│   └── ErrorHandlingMiddleware.cs
├── Utils/               # Utilidades
│   └── Validators.cs
├── Program.cs           # Configuración principal
└── appsettings.json     # Configuración de app
```

---

## 🔒 Flujo de Seguridad

### Registro
1. Validar email y contraseña
2. Hash Argon2 de la contraseña
3. Crear usuario en BD
4. Generar JWT (15 minutos)
5. Generar Refresh Token (7 días)
6. Retornar tokens al cliente

### Login
1. Buscar usuario por email
2. Verificar hash Argon2
3. Actualizar `LastLogin`
4. Generar nuevos JWT y Refresh Token
5. Retornar tokens

### Refresh Token
1. Validar que el usuario existe
2. Comparar Refresh Token almacenado
3. Verificar que no esté expirado
4. Generar nuevo JWT
5. Generar nuevo Refresh Token
6. Actualizar en BD

### Logout
1. Validar JWT
2. Invalidar Refresh Token (set to NULL)
3. Responder con confirmación

---

## 🧪 Testing

### Usando Swagger UI
```
http://localhost:5000
```

### Usando cURL

```bash
# Registro
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "SecurePass123!",
    "confirmPassword": "SecurePass123!"
  }'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "SecurePass123!"
  }'

# Refresh Token
curl -X POST http://localhost:5000/api/auth/refresh-token \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "user-id-from-response",
    "refreshToken": "refresh-token-from-response"
  }'

# Logout (requiere Bearer token)
curl -X POST http://localhost:5000/api/auth/logout \
  -H "Authorization: Bearer eyJhbGc..."

# Get Me
curl -X GET http://localhost:5000/api/auth/me \
  -H "Authorization: Bearer eyJhbGc..."

# Health Check
curl http://localhost:5000/health
```

### Usando Postman
1. Importar collection: [Ver endpoints arriba]
2. Usar variables de entorno para tokens
3. Ejecutar requests en orden

---

## 🔐 Mejores Prácticas de Seguridad Implementadas

### ✅ Contraseñas
- **Argon2**: Algoritmo de hashing más seguro (memoria-hard)
- **Validación fuerte**: 8+ caracteres, mayúsculas, minúsculas, números, especiales
- **No se devuelven** en respuestas

### ✅ Tokens
- **JWT con firma HMAC-SHA256**
- **Issuer y Audience** validados
- **ClockSkew = 0** (sin margen de tiempo)
- **Refresh Token de 64 bytes** (criptográficamente seguro)

### ✅ Datos
- **Emails normalizados** a minúsculas
- **Timestamps en UTC**
- **Índices de base de datos** para búsquedas rápidas
- **Timestamps en requests** para auditoría

### ✅ Errores
- **No revelar si usuario existe** (mismo error para email/password inválido)
- **Logging centralizado** de intentos fallidos
- **Manejo robusto de excepciones**

### ✅ API
- **CORS configurado** para orígenes específicos
- **HTTPS obligatorio** en producción
- **Rate limiting** (listo para implementar con NuGet)
- **Versionado de API** en rutas

---

## 📈 Próximas Mejoras

- [ ] Rate limiting por IP/usuario
- [ ] Two-Factor Authentication (2FA)
- [ ] OAuth2/OpenID Connect
- [ ] Auditoría de intentos fallidos
- [ ] Exportar a OpenAPI YAML
- [ ] Docker compose para local dev
- [ ] Kubernetes manifests
- [ ] Cache Redis para tokens invalidados
- [ ] Soporte para múltiples idiomas en errores
- [ ] Tests unitarios y de integración

---

## 🛠️ Troubleshooting

### Error: "Jwt:Secret no configurado"
→ Agregar en `appsettings.json` una secret key de al menos 32 caracteres

### Error: "PostgresConnection no está configurada"
→ Verificar conexión en `appsettings.json` y que PostgreSQL esté corriendo

### Error: "Database migration failed"
→ Ejecutar: `dotnet ef database drop` y luego `dotnet run`

### Error: "Invalid token"
→ Token expirado. Usar `/refresh-token` para obtener uno nuevo

---

## 📄 Licencia
MIT

## 📧 Soporte
support@snoopit.com

---

**Creado con ❤️ por SnoopiT Team**
