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

/**
 * Envía un correo con el enlace de restablecimiento de contraseña al usuario.
 */
const enviarCorreoRestablecerPassword = async ({ email, nombre, token }) => {
  const urlRestablecer = `${process.env.FRONTEND_URL || "http://localhost:5500"}/restablecer-password?token=${token}`;
  await transporter.sendMail({
    from: `"Computadora Express - Soporte" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: `🔑 Restablecer Contraseña - Computadora Express`,
    html: `
      <div style="font-family: sans-serif; color: #0b1f33; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e4ecf6; border-radius: 12px; background-color: #ffffff;">
        <h2 style="font-size: 20px; border-bottom: 2px solid #e4ecf6; padding-bottom: 10px; color: #1f4e79;">Restablecer tu contraseña</h2>
        <p>Hola, <strong>${nombre}</strong>,</p>
        <p>Recibimos una solicitud para restablecer la contraseña de tu cuenta en Computadora Express.</p>
        <p>Haz clic en el siguiente enlace para crear una nueva contraseña. Este enlace expira en 1 hora:</p>
        <p style="text-align: center; margin: 30px 0;">
          <a href="${urlRestablecer}" style="background-color: #0b1f33; color: #f4f7fb; text-decoration: none; padding: 12px 24px; border-radius: 9999px; font-weight: bold; font-size: 14px; display: inline-block;">Restablecer Contraseña</a>
        </p>
        <p style="font-size: 12px; color: #a0aec0;">Si el botón no funciona, puedes copiar y pegar el siguiente enlace en tu navegador:</p>
        <p style="font-size: 12px; color: #2e75b6; word-break: break-all;">${urlRestablecer}</p>
        <hr style="border: 0; border-top: 1px solid #e4ecf6; margin: 20px 0;" />
        <p style="font-size: 11px; color: #a0aec0;">Si no solicitaste este cambio, puedes ignorar este correo de forma segura; tu contraseña seguirá siendo la misma.</p>
      </div>
    `,
  });
};

/**
 * Envía un correo con la factura PDF de compra adjunta.
 */
const enviarCorreoFacturaCompra = async ({ email, nombre, compraId, pdfBuffer }) => {
  await transporter.sendMail({
    from: `"La Computadora Express" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: `🛒 Confirmación de Compra - Factura FAC-${compraId.toString().substring(18).toUpperCase()}`,
    html: `
      <div style="font-family: sans-serif; color: #0b1f33; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e4ecf6; border-radius: 12px; background-color: #ffffff;">
        <h2 style="font-size: 20px; border-bottom: 2px solid #e4ecf6; padding-bottom: 10px; color: #2e75b6;">¡Gracias por tu compra!</h2>
        <p>Hola, <strong>${nombre}</strong>,</p>
        <p>Hemos registrado correctamente tu compra en nuestra tienda. Queremos informarte que ya estamos procesando tus productos.</p>
        <p>Adjunto a este correo electrónico encontrarás tu <strong>Factura de Venta</strong> en formato PDF para tus registros y soporte.</p>
        <div style="background-color: #f4f7fb; padding: 15px; border-radius: 8px; margin: 20px 0; border: 1px solid #e4ecf6;">
          <p style="margin: 0; font-size: 13px;"><strong>Número de Factura:</strong> FAC-${compraId.toString().substring(18).toUpperCase()}</p>
          <p style="margin: 5px 0 0 0; font-size: 13px;"><strong>Punto de Entrega:</strong> Retiro en local (Villa Luz) o Envío a Domicilio (según seleccionaste).</p>
        </div>
        <p>Si tienes alguna duda sobre tu despacho o retiro, puedes escribirnos directamente a nuestra línea de soporte de WhatsApp.</p>
        <hr style="border: 0; border-top: 1px solid #e4ecf6; margin: 20px 0;" />
        <p style="font-size: 11px; color: #a0aec0; text-align: center;">La Computadora Express · Soporte de Tecnología · Bogotá</p>
      </div>
    `,
    attachments: [
      {
        filename: `factura-FAC-${compraId.toString().substring(18).toUpperCase()}.pdf`,
        content: pdfBuffer,
      },
    ],
  });
};

/**
 * Envía un correo con el recibo PDF de soporte técnico adjunto (Recibo de Ingreso).
 */
const enviarCorreoReciboServicio = async ({ email, nombre, orden, pdfBuffer }) => {
  await transporter.sendMail({
    from: `"La Computadora Express - Soporte" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: `🔧 Recibo de Soporte Técnico - Orden ORD-${orden.numeroOrden}`,
    html: `
      <div style="font-family: sans-serif; color: #0b1f33; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e4ecf6; border-radius: 12px; background-color: #ffffff;">
        <h2 style="font-size: 20px; border-bottom: 2px solid #e4ecf6; padding-bottom: 10px; color: #1f4e79;">Recibo de Soporte Técnico</h2>
        <p>Hola, <strong>${nombre}</strong>,</p>
        <p>Hemos ingresado con éxito tu equipo <strong>${orden.equipo}</strong> a nuestro laboratorio de soporte técnico.</p>
        <p>Adjunto a este correo electrónico encontrarás el <strong>Recibo de Soporte Técnico</strong> oficial en formato PDF. Te recomendamos conservarlo en tu celular para presentarlo el día de la reclamación y entrega física.</p>
        <div style="background-color: #f4f7fb; padding: 15px; border-radius: 8px; margin: 20px 0; border: 1px solid #e4ecf6;">
          <p style="margin: 0; font-size: 13px;"><strong>Número de Orden:</strong> ORD-${orden.numeroOrden}</p>
          <p style="margin: 5px 0 0 0; font-size: 13px;"><strong>Falla Reportada:</strong> ${orden.descripcion}</p>
          <p style="margin: 5px 0 0 0; font-size: 13px;"><strong>Estado Inicial:</strong> ${orden.estado.toUpperCase()}</p>
        </div>
        <p>Puedes realizar el seguimiento de tu reparación ingresando el código <strong>${orden.numeroOrden}</strong> en el buscador de nuestra página de inicio.</p>
        <hr style="border: 0; border-top: 1px solid #e4ecf6; margin: 20px 0;" />
        <p style="font-size: 11px; color: #a0aec0; text-align: center;">La Computadora Express · Cr 77a No.66-39 Villa Luz, Bogotá</p>
      </div>
    `,
    attachments: [
      {
        filename: `recibo-ORD-${orden.numeroOrden}.pdf`,
        content: pdfBuffer,
      },
    ],
  });
};

module.exports = {
  transporter,
  enviarCorreoContacto,
  enviarCorreoRestablecerPassword,
  enviarCorreoFacturaCompra,
  enviarCorreoReciboServicio,
};
