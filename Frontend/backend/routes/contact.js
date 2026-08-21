const express = require('express');
const nodemailer = require('nodemailer');
const router = express.Router();

// Configurar nodemailer (usando Gmail o tu servicio de correo)
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER || 'tu-email@gmail.com',
    pass: process.env.EMAIL_PASSWORD || 'tu-contraseña-app'
  }
});

// Ruta para enviar correo de contacto
router.post('/enviar', async (req, res) => {
  try {
    const { nombre, email, telefono, mensaje } = req.body;

    // Validación básica
    if (!nombre || !email || !mensaje) {
      return res.status(400).json({
        success: false,
        error: 'Por favor completa los campos requeridos'
      });
    }

    // Crear el contenido del correo
    const asunto = `Nuevo mensaje de contacto de ${nombre}`;
    const htmlContent = `
      <h2>Nuevo mensaje de contacto</h2>
      <p><strong>Nombre:</strong> ${nombre}</p>
      <p><strong>Email:</strong> ${email}</p>
      ${telefono ? `<p><strong>Teléfono:</strong> ${telefono}</p>` : ''}
      <hr>
      <h3>Mensaje:</h3>
      <p>${mensaje.replace(/\n/g, '<br>')}</p>
      <hr>
      <p><em>Enviado desde: ${new Date().toLocaleString()}</em></p>
    `;

    // Enviar correo al administrador
    await transporter.sendMail({
      from: process.env.EMAIL_USER || 'tu-email@gmail.com',
      to: 'maximiliano.mery@gmail.com',
      subject: asunto,
      html: htmlContent,
      replyTo: email
    });

    // Enviar correo de confirmación al usuario
    await transporter.sendMail({
      from: process.env.EMAIL_USER || 'tu-email@gmail.com',
      to: email,
      subject: 'Confirmación de recepción - SendCom',
      html: `
        <h2>¡Gracias por contactarnos!</h2>
        <p>Hola ${nombre},</p>
        <p>Hemos recibido tu mensaje correctamente. Pronto nos pondremos en contacto contigo.</p>
        <br>
        <p>Saludos,<br>Equipo SendCom</p>
      `
    });

    res.json({
      success: true,
      message: 'Mensaje enviado correctamente'
    });

  } catch (error) {
    console.error('Error al enviar correo:', error);
    res.status(500).json({
      success: false,
      error: 'Error al enviar el mensaje. Intenta más tarde.'
    });
  }
});

module.exports = router;
