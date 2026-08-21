# SendCom - Sistema de Autenticación Full Stack

Sistema completo de autenticación con backend .NET Core y frontend Angular con Material Design.

## ⚡ Inicio Rápido

```powershell
# Iniciar backend + frontend automáticamente
.\start-fullstack-angular.ps1
```

Luego abre: **http://localhost:4200**

## 📦 ¿Qué incluye?

### 🔙 Backend (.NET Core)

- API REST con autenticación JWT
- Tokens de acceso y refresco
- PostgreSQL / MongoDB
- Validaciones robustas
- **Puerto:** http://localhost:5169

### 🎨 Frontend (Angular + Material)

- Interfaz moderna con Material Design
- Login y Registro
- Dashboard protegido
- Renovación automática de tokens
- **Puerto:** http://localhost:4200

## 📂 Documentación

- 📖 [Guía Completa del Proyecto](PROYECTO-FULLSTACK.md)
- ⚡ [Inicio Rápido Frontend](Frontend/sendcom-notas-angular/QUICKSTART.md)
- 📚 [README Backend](Backend/AuthServices/README.md)
- 📚 [README Frontend](Frontend/sendcom-notas-angular/README.md)

## 🚀 Instalación Manual

### Backend

```bash
cd Backend/AuthServices
dotnet restore
dotnet run
```

### Frontend Angular

```bash
cd Frontend/sendcom-notas-angular
npm install
npm start
```

## 🎯 Características

- ✅ **Autenticación JWT** - Access y Refresh tokens
- ✅ **Material Design** - UI moderna y responsiva
- ✅ **Validaciones** - Frontend y backend sincronizadas
- ✅ **Guards de rutas** - Protección de páginas
- ✅ **Interceptores HTTP** - Token automático en requests
- ✅ **Renovación de tokens** - Automática al expirar
- ✅ **Manejo de errores** - User-friendly messages

## 📸 Capturas

### Login

![Login]

- Email y contraseña
- Validación en tiempo real
- Redirección al dashboard

### Registro

![Registro]

- Validación de contraseña fuerte
- Confirmación de contraseña
- Mensajes de error claros

### Dashboard

![Dashboard]

- Información del usuario
- Menú de usuario
- Cerrar sesión

## 🛠️ Stack Tecnológico

| Componente    | Tecnología           |
| ------------- | -------------------- |
| Backend API   | ASP.NET Core 10.0    |
| Base de Datos | PostgreSQL / MongoDB |
| Frontend      | Angular 12           |
| UI Framework  | Angular Material     |
| Autenticación | JWT Bearer           |
| Seguridad     | BCrypt, HTTPS        |

## 📝 Requisitos

- .NET 10.0 SDK
- Node.js 14+
- PostgreSQL 13+ o MongoDB 5+
- Angular CLI 12+

## 🔐 Ejemplo de Uso

### 1. Registro

```typescript
POST /api/auth/register
{
  "email": "usuario@ejemplo.com",
  "password": "Password@123",
  "confirmPassword": "Password@123"
}
```

### 2. Login

```typescript
POST /api/auth/login
{
  "email": "usuario@ejemplo.com",
  "password": "Password@123"
}
```

### 3. Respuesta

```typescript
{
  "accessToken": "eyJhbGc...",
  "refreshToken": "dGh5...",
  "expiresIn": 3600,
  "tokenType": "Bearer",
  "user": {
    "id": "123",
    "email": "usuario@ejemplo.com",
    "createdAt": "2026-01-05T..."
  }
}
```

## 🐛 Troubleshooting

### Puerto en uso

```bash
# Cambiar puerto del frontend
ng serve --port 4300

# Cambiar puerto del backend
# Editar: Backend/AuthServices/Properties/launchSettings.json
```

### Error de CORS

Verifica en `Backend/AuthServices/Program.cs`:

```csharp
policy.WithOrigins("http://localhost:4200")
```

### Error OpenSSL (Node.js 17+)

Ya está configurado en `package.json`:

```json
"start": "SET NODE_OPTIONS=--openssl-legacy-provider && ng serve"
```

## 📞 Soporte

Para más información, revisa la [documentación completa](PROYECTO-FULLSTACK.md).

---

**Desarrollado con ❤️ para SendCom**
