# SendCom - Proyecto Full Stack Completo

## 📁 Estructura del Proyecto

```
sendcom/
├── Backend/
│   └── AuthServices/          # API .NET Core con autenticación JWT
│       ├── Controllers/       # Endpoints de autenticación
│       ├── Services/         # Lógica de negocio
│       ├── Models/           # Entidades
│       ├── DTOs/             # Data Transfer Objects
│       └── Database/         # Configuración de BD
│
└── Frontend/
    ├── sendcom-notas/        # Frontend Astro (antiguo)
    └── sendcom-notas-angular/      # Frontend Angular con Material ✨ NUEVO
        ├── src/
        │   ├── app/
        │   │   ├── components/    # Login, Register, Dashboard
        │   │   ├── services/      # AuthService, TokenService
        │   │   ├── guards/        # AuthGuard
        │   │   ├── interceptors/  # AuthInterceptor
        │   │   └── models/        # Interfaces TypeScript
        │   └── environments/      # Configuración
        └── QUICKSTART.md
```

## 🚀 Inicio Rápido

### Opción 1: Script Automático (Recomendado)

```powershell
.\start-fullstack-angular.ps1
```

### Opción 2: Manual

**Backend:**

```bash
cd Backend/AuthServices
dotnet run
# Disponible en: http://localhost:5169
```

**Frontend Angular:**

```bash
cd Frontend/sendcom-notas-angular
npm install
npm start
# Disponible en: http://localhost:4200
```

## 🔐 Sistema de Autenticación

### Backend (.NET Core)

- ✅ JWT con Access Token y Refresh Token
- ✅ Bcrypt para hasheo de contraseñas
- ✅ PostgreSQL o MongoDB
- ✅ Validaciones robustas
- ✅ CORS configurado
- ✅ Middleware de manejo de errores

**Endpoints:**

- `POST /api/auth/register` - Registro
- `POST /api/auth/login` - Login
- `POST /api/auth/logout` - Logout
- `POST /api/auth/refresh` - Renovar token

### Frontend (Angular + Material)

- ✅ Componentes Material Design
- ✅ Reactive Forms con validaciones
- ✅ Guards de rutas
- ✅ Interceptor HTTP automático
- ✅ Renovación automática de tokens
- ✅ Manejo de errores
- ✅ LocalStorage para tokens

**Páginas:**

- `/login` - Inicio de sesión
- `/register` - Registro de usuarios
- `/dashboard` - Panel protegido

## 🎨 Tecnologías

### Backend

- ASP.NET Core 10.0
- Entity Framework Core
- JWT Bearer Authentication
- BCrypt.Net
- PostgreSQL / MongoDB

### Frontend Angular

- Angular 12
- Angular Material
- RxJS
- TypeScript
- SCSS

## 📝 Validaciones de Contraseña

```regex
^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$
```

Requiere:

- ✅ Mínimo 8 caracteres
- ✅ Al menos una mayúscula
- ✅ Al menos una minúscula
- ✅ Al menos un número
- ✅ Al menos un carácter especial (@$!%\*?&)

## 🔄 Flujo de Autenticación

1. **Registro/Login**

   - Usuario envía credenciales
   - Backend valida y genera tokens JWT
   - Tokens se almacenan en localStorage

2. **Navegación**

   - AuthGuard verifica autenticación
   - Interceptor agrega token a peticiones
   - Acceso a rutas protegidas

3. **Token Expirado**

   - Interceptor detecta 401
   - Renueva automáticamente con refreshToken
   - Si falla, redirige a login

4. **Logout**
   - Limpia tokens del localStorage
   - Notifica al backend
   - Redirige a login

## 📚 Documentación Adicional

- Backend: `Backend/AuthServices/README.md`
- Frontend: `Frontend/sendcom-notas-angular/README.md`
- Guía rápida: `Frontend/sendcom-notas-angular/QUICKSTART.md`

## 🛠️ Comandos Útiles

### Backend

```bash
dotnet build                    # Compilar
dotnet run                      # Ejecutar
dotnet ef migrations add <name> # Nueva migración
dotnet ef database update       # Aplicar migraciones
```

### Frontend

```bash
npm install                # Instalar dependencias
npm start                  # Ejecutar en desarrollo
npm run build              # Compilar producción
ng generate component <name>  # Nuevo componente
```

## 🐛 Solución de Problemas

### Backend no inicia

- Verifica que PostgreSQL/MongoDB esté ejecutándose
- Revisa `appsettings.Development.json`
- Ejecuta migraciones: `dotnet ef database update`

### Frontend - Error OpenSSL

- Ya está configurado en `package.json` con `--openssl-legacy-provider`

### Error de CORS

- Verifica que el backend tenga la política CORS para `http://localhost:4200`
- Revisa `Program.cs` en el backend

### Tokens no funcionan

- Verifica que `JWT_SECRET` esté configurado en el backend
- Revisa la consola del navegador para errores

## 🔒 Seguridad

- ✅ Contraseñas hasheadas con BCrypt
- ✅ Tokens JWT firmados
- ✅ HttpOnly cookies (opcional)
- ✅ CORS configurado
- ✅ Validación en frontend y backend
- ✅ HTTPS en producción

## 📄 Licencia

Proyecto privado - SendCom

## 👥 Equipo

Desarrollado para SendCom

---

**Última actualización:** Enero 2026
