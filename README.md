# SendCom Notas - Sistema de Autenticación Fullstack

Sistema completo de autenticación y gestión de usuarios con verificación de email y recuperación de contraseña.

## 🚀 Tecnologías

### Backend
- **.NET 10** (C#)
- **Entity Framework Core** (PostgreSQL / MongoDB)
- **JWT Authentication** con Refresh Tokens
- **Argon2id** para hashing de contraseñas
- **SMTP** para emails transaccionales

### Frontend
- **Astro 5.16** con Tailwind CSS v4
- **Angular 15+** con Material Design
- **TypeScript**

## 📋 Características

### Seguridad
✅ Autenticación JWT con tokens de corta duración (15 min)  
✅ Refresh tokens HTTP-only (7 días)  
✅ Hashing Argon2id (resistente a GPU attacks)  
✅ Verificación de email obligatoria  
✅ Recuperación de contraseña vía email  
✅ Protección contra timing attacks  
✅ Validación de contraseñas robustas  
✅ CORS configurado  

### Arquitectura
- Repository Pattern para abstracción de datos
- Inyección de dependencias
- Middleware de manejo de errores
- Soporte multi-database (PostgreSQL + MongoDB)
- Async/await en todas las operaciones I/O

## 🛠️ Setup

### Prerrequisitos
- .NET 10 SDK
- Node.js 18+
- PostgreSQL 14+ (o MongoDB)
- Git

### 1. Clonar repositorio
```bash
git clone https://github.com/TU_USUARIO/sendcom.git
cd sendcom
```

### 2. Configurar Backend

#### Configuración de Base de Datos
```bash
cd Backend/AuthServices
cp appsettings.Example.json appsettings.json
```

Editar `appsettings.json` y configurar:
- **PostgreSQL**: Cambiar contraseña en `ConnectionStrings:PostgresConnection`
- **JWT Secret**: Generar un string aleatorio de 32+ caracteres
- **SMTP** (opcional): Configurar para envío de emails

#### Generar JWT Secret
```bash
# PowerShell
-join ((65..90) + (97..122) + (48..57) | Get-Random -Count 32 | ForEach-Object {[char]$_})

# Linux/Mac
openssl rand -base64 32
```

#### Aplicar migraciones
```bash
dotnet ef database update
```

#### Ejecutar backend
```bash
dotnet run
# Backend disponible en http://localhost:5169
```

### 3. Configurar Frontend (Astro)

```bash
cd Frontend/sendcom-notas
npm install
npm run dev
# Frontend disponible en http://localhost:4321
```

### 4. Configurar Frontend Angular (Opcional)

```bash
cd Frontend/sendcom-notas-angular
npm install
npm start
# Frontend disponible en http://localhost:4200
```

## 📧 Configuración de Email

### Modo Desarrollo (Default)
Con `Email:Enabled = false`, los emails se imprimen en consola:
```
📧 EMAIL DE VERIFICACIÓN
Para: user@example.com
Token: abc123...
```

### Modo Producción
1. Configurar cuenta Gmail:
   - Activar verificación en 2 pasos
   - Generar "Contraseña de aplicación"
2. Editar `appsettings.json`:
```json
{
  "Email": {
    "Enabled": true,
    "SmtpHost": "smtp.gmail.com",
    "SmtpPort": 587,
    "SmtpUsername": "tu-email@gmail.com",
    "SmtpPassword": "tu-app-password",
    "FromEmail": "tu-email@gmail.com"
  }
}
```

## 📡 API Endpoints

### Autenticación
```
POST /api/Auth/register              - Registrar usuario
POST /api/Auth/login                 - Iniciar sesión
POST /api/Auth/refresh               - Refrescar tokens
POST /api/Auth/logout                - Cerrar sesión
```

### Verificación de Email
```
POST /api/Auth/verify-email          - Verificar email con token
POST /api/Auth/resend-verification   - Reenviar email de verificación
```

### Recuperación de Contraseña
```
POST /api/Auth/forgot-password       - Solicitar reset de contraseña
POST /api/Auth/reset-password        - Restablecer contraseña con token
```

## 🗂️ Estructura del Proyecto

```
sendcom/
├── Backend/
│   └── AuthServices/
│       ├── Controllers/         # Endpoints REST
│       ├── Services/           # Lógica de negocio
│       ├── Repositories/       # Acceso a datos
│       ├── Models/             # Entidades
│       ├── DTOs/               # Data Transfer Objects
│       ├── Middleware/         # Middleware personalizado
│       ├── Migrations/         # Migraciones EF Core
│       └── Database/           # DbContext
│
├── Frontend/
│   ├── sendcom-notas/         # Frontend Astro
│   │   └── src/
│   │       ├── pages/         # Rutas
│   │       ├── components/    # Componentes
│   │       └── lib/           # Utilidades
│   │
│   └── sendcom-notas-angular/ # Frontend Angular
│       └── src/
│           ├── app/
│           │   ├── components/
│           │   ├── services/
│           │   └── guards/
│           └── environments/
│
└── EMAIL-VERIFICATION-SYSTEM.md  # Documentación detallada
```

## 🔒 Seguridad - Mejores Prácticas

- ✅ Secrets en archivos de configuración ignorados por Git
- ✅ No revelar si usuarios existen (prevenir enumeración)
- ✅ Tokens de un solo uso con expiración
- ✅ Validación en frontend y backend
- ✅ HTTP-only cookies para refresh tokens
- ✅ Rate limiting recomendado para producción
- ✅ Logs de auditoría para operaciones sensibles

## 🧪 Testing

### Test Registro y Verificación
1. Registrar usuario en `/register`
2. Ver token en consola del backend (modo desarrollo)
3. Abrir `/verify-email?token=TOKEN_AQUI`
4. Login con credenciales

### Test Recuperación de Contraseña
1. Click en "¿Olvidaste tu contraseña?"
2. Ver token en consola del backend
3. Abrir `/reset-password?token=TOKEN_AQUI`
4. Establecer nueva contraseña
5. Login con nueva contraseña

## 📚 Documentación Adicional

- [Sistema de Verificación de Email](EMAIL-VERIFICATION-SYSTEM.md) - Documentación completa
- [Proyecto Fullstack](PROYECTO-FULLSTACK.md) - Overview del proyecto

## 🛡️ Migraciones de Usuario Existentes

Si ya tienes usuarios en la base de datos, ejecuta:

```sql
-- Marcar usuarios existentes como verificados
UPDATE "Users" SET "IsEmailVerified" = true;
```

O implementa un flujo para que soliciten verificación.

## 🚧 Roadmap

- [ ] Rate limiting en endpoints de email
- [ ] Health check endpoint
- [ ] Swagger/OpenAPI documentation
- [ ] Unit tests con xUnit
- [ ] Caching con Redis
- [ ] CI/CD pipeline
- [ ] Despliegue en Azure

## 👨‍💻 Desarrollo

### Comandos útiles

```bash
# Backend
dotnet build                          # Compilar
dotnet run                           # Ejecutar
dotnet ef migrations add [Nombre]    # Nueva migración
dotnet ef database update            # Aplicar migraciones

# Frontend Astro
npm run dev                          # Desarrollo
npm run build                        # Build producción
npm run preview                      # Preview build

# Frontend Angular
npm start                            # Desarrollo
npm run build                        # Build producción
```

## 📝 Licencia

[Especifica tu licencia aquí]

## 🤝 Contribuciones

Las contribuciones son bienvenidas. Por favor:
1. Fork el proyecto
2. Crea una rama feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

---

Desarrollado con ❤️ para SendCom Notas
