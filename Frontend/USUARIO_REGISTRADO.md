# 👤 USUARIO REGISTRADO EN SENDCOM

## Datos del Usuario Admin

### Información Personal
- **ID**: 1
- **Nombre**: Admin
- **Email**: admin@sendcom.com
- **Rol**: super_usuario
- **Estado**: Activo ✓
- **Fecha de Creación**: 2026-01-22 01:08:12 UTC-3

---

## 🔐 Credenciales de Acceso

```
Email:       admin@sendcom.com
Contraseña:  Admin123!
```

---

## ✨ Permisos y Acceso

### Como Super Usuario, tiene:
✓ Acceso a dashboard completo
✓ Acceso al panel de administración
✓ Capacidad de gestionar usuarios
✓ Todas las funcionalidades disponibles
✓ Información de otros usuarios

---

## 🚀 Cómo Acceder

1. Abre: `http://localhost:5173`
2. Haz clic en "🔐 Iniciar Sesión"
3. Ingresa:
   - **Email**: admin@sendcom.com
   - **Contraseña**: Admin123!
4. Click en "Iniciar Sesión"
5. ¡Entra al Dashboard!

---

## 📝 Notas

- La contraseña está hasheada en la BD con bcryptjs
- Las sesiones duran 24 horas
- El usuario está activo y funcional
- Puedes crear más usuarios usando el botón "Registrarse"

---

## 📊 Ver Tabla Completa

Para ver todos los usuarios registrados, ejecuta:

```sql
SELECT id, nombre, email, rol, fecha_creacion, activo FROM usuarios;
```

En la base de datos `sendcom_db`
