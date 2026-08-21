# Configuración de Correo para SendCom

## Requisitos

Para que el formulario de contacto funcione, necesitas configurar nodemailer con tus credenciales de Gmail.

## Pasos para configurar:

### 1. Instalar nodemailer (si no está instalado)
```bash
cd backend
npm install nodemailer
```

### 2. Habilitar "Contraseña de Aplicación" en Gmail

1. Ve a tu cuenta de Google: https://myaccount.google.com
2. Selecciona **Seguridad** en el menú izquierdo
3. Busca **"Contraseñas de aplicaciones"** (debe estar habilitada la verificación de dos pasos)
4. Selecciona:
   - App: **Mail**
   - Device (Dispositivo): **Windows Computer** (o tu sistema)
5. Se generará una contraseña de 16 caracteres
6. Cópiala (sin espacios)

### 3. Configurar variables de entorno

1. Abre o crea el archivo `.env` en la carpeta `backend/`
2. Agrega:
```
EMAIL_USER=maximiliano.mery@gmail.com
EMAIL_PASSWORD=tu-contraseña-de-16-caracteres
```

3. Reemplaza con tus datos:
   - `EMAIL_USER`: Tu correo de Gmail
   - `EMAIL_PASSWORD`: La contraseña de aplicación generada (sin espacios)

### 4. Reinicia el servidor

```bash
node server.js
```

## Prueba el formulario

1. Ve a http://localhost:5173/contacto
2. Completa el formulario de contacto
3. Los correos se enviarán a: maximiliano.mery@gmail.com
4. El usuario recibirá un correo de confirmación

## Información adicional

- **EMAIL_USER**: Debe ser el correo de Gmail desde el que se enviarán los mensajes
- **EMAIL_PASSWORD**: Es la contraseña de aplicación (NOT tu contraseña regular de Gmail)
- El formulario también envía un correo de confirmación al usuario que envía el mensaje
- Los errores se registran en la consola del servidor

## Solución de problemas

Si recibes errores al enviar:

1. Verifica que nodemailer esté instalado: `npm list nodemailer`
2. Revisa que el `.env` tenga las credenciales correctas
3. Asegúrate de haber habilitado la "Contraseña de aplicación" en Gmail
4. Revisa la consola del servidor para ver el error exacto
5. Si usas otro proveedor de correo, modifica la configuración en `routes/contact.js`

## Alternativas

Si no quieres usar Gmail, puedes usar otros servicios:
- SendGrid
- Mailgun
- AWS SES
- Tu servidor SMTP privado

Contacta al administrador si necesitas ayuda configurando otra alternativa.
