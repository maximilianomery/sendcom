# Guía Rápida - SendCom Angular

## 🚀 Inicio Rápido

### 1. Instalar dependencias

```bash
npm install
```

### 2. Configurar Backend

Asegúrate de que el backend esté ejecutándose en `http://localhost:5000`

### 3. Ejecutar aplicación

```bash
npm start
```

La aplicación estará disponible en `http://localhost:4200`

## 📱 Rutas Disponibles

- `/login` - Página de inicio de sesión
- `/register` - Página de registro
- `/dashboard` - Dashboard (requiere autenticación)

## 🔑 Cuentas de Prueba

Para probar, regístrate con:

- **Email**: test@sendcom.com
- **Contraseña**: Test@1234 (debe cumplir los requisitos)

## 🎨 Material Design

El proyecto usa Angular Material con los siguientes componentes:

- Material Cards
- Material Form Fields
- Material Buttons
- Material Icons
- Material Toolbar
- Material Menu
- Material Progress Spinner

## 🔧 Scripts Disponibles

```bash
npm start          # Ejecutar en desarrollo
npm run build      # Compilar para producción
npm run watch      # Compilar en modo watch
npm test           # Ejecutar pruebas
```

## 🐛 Solución de Problemas

### Error de OpenSSL

Si encuentras errores de OpenSSL, los scripts ya están configurados con `--openssl-legacy-provider`.

### Error de CORS

Verifica que el backend tenga CORS habilitado para `http://localhost:4200`:

```csharp
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowWithCredentials", policy =>
    {
        policy.WithOrigins("http://localhost:4200")
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials();
    });
});
```

### Puerto en uso

Si el puerto 4200 está en uso:

```bash
ng serve --port 4300
```

## 📝 Validaciones de Contraseña

La contraseña debe:

- Tener mínimo 8 caracteres
- Contener al menos una mayúscula
- Contener al menos una minúscula
- Contener al menos un número
- Contener al menos un carácter especial (@$!%\*?&)

## 🔐 Flujo de Tokens

1. Login/Registro → Recibe accessToken y refreshToken
2. Los tokens se guardan en localStorage
3. Cada petición HTTP incluye el accessToken en el header
4. Si el token expira (401), se renueva automáticamente
5. Si la renovación falla, se redirige al login

## 📚 Más Información

Ver [README.md](README.md) para documentación completa.
