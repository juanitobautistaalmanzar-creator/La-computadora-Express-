const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: Number(process.env.EMAIL_PORT),
  secure: Number(process.env.EMAIL_PORT) === 465, // true para 465, false para 587
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

/**
 * Envía un correo de notificación al dueño del negocio
 * cuando llega un nuevo mensaje de contacto.
 */
const enviarCorreoContacto = async ({ nombre, correo, telefono, mensaje }) => {
  await transporter.sendMail({
    from: `"Computadora Express - Web" <${process.env.EMAIL_USER}>`,
    to: process.env.EMAIL_DESTINO,
    replyTo: correo,
    subject: `📩 Nuevo mensaje de contacto - ${nombre}`,
    html: `
      <h2>Nuevo mensaje desde el formulario web</h2>
      <p><strong>Nombre:</strong> ${nombre}</p>
      <p><strong>Correo:</strong> ${correo}</p>
      <p><strong>Teléfono:</strong> ${telefono || "No proporcionado"}</p>
      <p><strong>Mensaje:</strong></p>
      <p>${mensaje}</p>
    `,
  });
};

module.exports = { transporter, enviarCorreoContacto };
