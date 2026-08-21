# Email Verification & Password Recovery System

## 📧 Sistema Implementado

Se ha implementado un sistema completo de verificación de email y recuperación de contraseña para la aplicación SendCom Notas.

## 🔑 Características Principales

### 1. Verificación de Email al Registrarse

- **Flujo**: Usuario se registra → Recibe email con enlace → Verifica email → Puede iniciar sesión
- **Token**: Válido por 24 horas
- **Backend**: Tokens almacenados en campo `EmailVerificationToken` con fecha de expiración
- **Frontend**: Página `/verify-email?token=XXX` para validar

### 2. Recuperación de Contraseña

- **Flujo**: Usuario solicita → Recibe email con enlace → Ingresa nueva contraseña
- **Token**: Válido por 1 hora
- **Backend**: Tokens almacenados en campo `PasswordResetToken` con fecha de expiración
- **Frontend**: Página `/reset-password?token=XXX` con formulario

### 3. Reenvío de Email de Verificación

- **Endpoint**: `POST /api/Auth/resend-verification`
- **Uso**: Si el usuario no recibió el email o expiró

## 🛠️ Cambios Implementados

### Backend

#### **Nuevos Archivos**

- `Services/EmailService.cs`: Servicio SMTP con templates HTML
- `DTOs/EmailVerificationDtos.cs`: DTOs para forgot-password, reset-password, verify-email

#### **Archivos Modificados**

- `Models/User.cs`: +5 campos (IsEmailVerified, EmailVerificationToken, etc.)
- `Services/AuthService.cs`:
  - Inyección de IEmailService
  - Modificado `RegisterAsync()` - envía email, no retorna tokens
  - Modificado `LoginAsync()` - verifica email antes de permitir login
  - Nuevos métodos: `GenerateEmailVerificationToken()`, `VerifyEmailAsync()`, `GeneratePasswordResetToken()`, `ResetPasswordAsync()`, `GetUserByEmailAsync()`, `UpdateUserAsync()`
- `Controllers/AuthController.cs`: +4 endpoints nuevos
- `Repositories/IUserRepository.cs`: +2 métodos para buscar por tokens
- `Repositories/UserRepositoryPostgres.cs`: Implementación de métodos de tokens
- `Repositories/UserRepositoryMongo.cs`: Implementación de métodos de tokens
- `DTOs/AuthResponseDto.cs`: AccessToken y RefreshToken ahora opcionales (para registro)
- `Program.cs`: Registrado `IEmailService` en DI
- `appsettings.json`: Configuración de Email y Frontend URL

#### **Migraciones**

- `20260107041454_AddEmailVerification.cs`: Agrega campos de verificación a tabla Users

### Frontend (Astro)

#### **Nuevas Páginas**

- `/verify-email.astro`: Valida token y muestra resultado (success/error)
- `/reset-password.astro`: Formulario para nueva contraseña con validación
- Modificado `/recuperar-contrasena.astro`: Llama a endpoint forgot-password

#### **Páginas Actualizadas**

- `/register.astro`: Muestra mensaje "Revisa tu email" en lugar de login automático
- `/index.astro`: Mismo cambio en formulario de registro

## 📡 Endpoints API

### Autenticación Básica (Existentes)

```
POST /api/Auth/register   → Registra usuario (ahora envía email)
POST /api/Auth/login      → Login (ahora requiere email verificado)
POST /api/Auth/refresh    → Refresca tokens
POST /api/Auth/logout     → Cierra sesión
```

### Email Verification (Nuevos)

```
POST /api/Auth/verify-email         → Verifica email con token
POST /api/Auth/forgot-password      → Solicita reset de contraseña
POST /api/Auth/reset-password       → Restablece contraseña con token
POST /api/Auth/resend-verification  → Reenvía email de verificación
```

## ⚙️ Configuración

### appsettings.json

```json
{
  "Email": {
    "Enabled": false, // false = log a consola, true = envía emails
    "SmtpHost": "smtp.gmail.com",
    "SmtpPort": 587,
    "SmtpUsername": "your-email@gmail.com",
    "SmtpPassword": "your-app-password", // App Password de Gmail
    "FromEmail": "your-email@gmail.com",
    "FromName": "SendCom Notas"
  },
  "Frontend": {
    "Url": "http://localhost:4321" // URL base para enlaces en emails
  }
}
```

### Configurar Gmail SMTP

1. Ir a cuenta de Google → Seguridad
2. Activar verificación en 2 pasos
3. Generar "Contraseña de aplicación"
4. Usar esa contraseña en `SmtpPassword`
5. Cambiar `Email:Enabled` a `true`

## 🧪 Modo Desarrollo

Con `Email:Enabled = false`, los emails se imprimen en consola del backend en lugar de enviarse:

```
📧 EMAIL DE VERIFICACIÓN
Para: test@example.com
Token: abc123...
```

## 🔐 Seguridad

### Tokens

- **Email Verification**: 24 horas de validez
- **Password Reset**: 1 hora de validez
- Tokens únicos por usuario (solo el último es válido)
- Tokens se limpian después de uso

### Passwords

- Almacenadas con Argon2id hash
- Frontend valida: longitud, mayúsculas, minúsculas, números, caracteres especiales
- Backend valida longitud mínima

### Login

- No revela si el email existe (security best practice)
- Bloquea login si email no verificado
- JWT con expiración corta (15 min)
- Refresh tokens HTTP-only (7 días)

## 🎨 UI/UX

### Registro

1. Usuario completa formulario
2. Mensaje: "¡Registro exitoso! Hemos enviado un correo de verificación a tu email"
3. Usuario va a su correo
4. Click en enlace → Redirige a `/verify-email?token=XXX`
5. Página muestra: "✓ Email verificado! Ya puedes iniciar sesión"

### Login sin verificar

- Mensaje: "Debes verificar tu email antes de iniciar sesión. Revisa tu correo electrónico."

### Recuperar Contraseña

1. Usuario ingresa email en `/recuperar-contrasena`
2. Mensaje: "Se ha enviado un enlace de recuperación a tu correo"
3. Usuario va a su correo
4. Click en enlace → Redirige a `/reset-password?token=XXX`
5. Ingresa nueva contraseña
6. Mensaje: "¡Contraseña restablecida exitosamente! Redirigiendo..."

## 📊 Estado de la Base de Datos

### Tabla Users (PostgreSQL)

```sql
-- Nuevas columnas agregadas:
IsEmailVerified BOOLEAN DEFAULT FALSE
EmailVerificationToken TEXT NULL
EmailVerificationTokenExpiry TIMESTAMP WITH TIME ZONE NULL
PasswordResetToken TEXT NULL
PasswordResetTokenExpiry TIMESTAMP WITH TIME ZONE NULL
```

### MongoDB

- Se adapta automáticamente a los nuevos campos del modelo User
- No requiere migraciones explícitas

## 🚀 Testing

### Test Local (Sin SMTP)

1. Registrar usuario en http://localhost:4321/register
2. Ver token en consola del backend
3. Copiar token y abrir: `http://localhost:4321/verify-email?token=PEGAR_TOKEN_AQUI`
4. Confirmar verificación exitosa
5. Intentar login → debe funcionar

### Test Forgot Password

1. Click en "¿Olvidaste tu contraseña?"
2. Ingresar email registrado
3. Ver token en consola del backend
4. Abrir: `http://localhost:4321/reset-password?token=PEGAR_TOKEN_AQUI`
5. Ingresar nueva contraseña
6. Login con nueva contraseña

### Test Producción (Con SMTP)

1. Configurar Gmail SMTP en appsettings.json
2. Cambiar `Email:Enabled` a `true`
3. Reiniciar backend
4. Registro → Verificar que llega email real
5. Click en enlace del email → Verificar cuenta

## 📝 Notas Importantes

### Para Usuarios Existentes

Los usuarios registrados ANTES de esta implementación tienen `IsEmailVerified = false` por defecto.

**Opciones**:

1. **Marcar como verificados manualmente** (base de datos):
   ```sql
   UPDATE "Users" SET "IsEmailVerified" = true;
   ```
2. **Usar endpoint resend-verification**: Los usuarios pueden solicitar email de verificación

### Desarrollo vs Producción

- **Desarrollo**: `Email:Enabled = false` → Tokens en consola
- **Producción**: `Email:Enabled = true` → Emails reales vía SMTP

### Frontend URL

La configuración `Frontend:Url` en appsettings.json debe coincidir con la URL real del frontend para que los enlaces en emails funcionen correctamente.

## 🐛 Troubleshooting

### "Debes verificar tu email" pero ya lo hice

- Verificar en BD que `IsEmailVerified = true`
- Revisar que el token no haya expirado (24h)
- Usar endpoint `/resend-verification`

### Email no llega (SMTP habilitado)

- Verificar credenciales SMTP
- Revisar que Gmail permite "Aplicaciones menos seguras" o usar App Password
- Revisar logs del backend para errores SMTP
- Verificar puerto 587 no esté bloqueado

### Token inválido o expirado

- Tokens de verificación expiran en 24h
- Tokens de reset expiran en 1h
- Solo el último token generado es válido
- Solicitar nuevo token con `/resend-verification` o `/forgot-password`

## ✅ Checklist de Implementación

- [x] Modelo User extendido con campos de verificación
- [x] EmailService con templates HTML
- [x] AuthService métodos de verificación y reset
- [x] Controller endpoints nuevos
- [x] Repository métodos de búsqueda por tokens
- [x] Migración de base de datos aplicada
- [x] Configuración SMTP en appsettings.json
- [x] Frontend: página verify-email
- [x] Frontend: página reset-password
- [x] Frontend: actualizado recuperar-contrasena
- [x] Frontend: actualizado registro (no login automático)
- [x] Testing local (modo consola)
- [ ] Testing producción (SMTP real) - Pendiente configurar Gmail

## 🎯 Próximos Pasos

1. **Configurar SMTP real** para testing de emails
2. **Decidir qué hacer con usuarios existentes** (migrar o requerir verificación)
3. **Considerar límite de rate** en endpoints de email (prevenir spam)
4. **Agregar logs de auditoría** para intentos de verificación
5. **UI para "Reenviar email"** si no llega en primera instancia
6. **Notificaciones de seguridad** cuando se cambia contraseña

---

**Estado**: ✅ Sistema completamente funcional en modo desarrollo  
**Autor**: GitHub Copilot  
**Fecha**: 2026-01-07
