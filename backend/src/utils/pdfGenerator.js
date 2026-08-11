const PDFDocument = require("pdfkit");
const fs = require("fs");
const path = require("path");

// Resolutor de ruta del logotipo
const obtenerRutaLogo = () => {
  const ruta1 = path.join(__dirname, "../../../frontend/public/logo.png");
  if (fs.existsSync(ruta1)) return ruta1;

  const ruta2 = "C:\\Users\\USER\\Desktop\\Computadora Express\\frontend\\public\\logo.png";
  if (fs.existsSync(ruta2)) return ruta2;

  return null;
};

// Formateador de precios en Pesos Colombianos
const formatoPrecio = (valor) => {
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    minimumFractionDigits: 0,
  }).format(valor || 0);
};

// Formateador de fechas
const formatoFecha = (fechaStr) => {
  const fecha = fechaStr ? new Date(fechaStr) : new Date();
  return fecha.toLocaleDateString("es-CO", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

/**
 * Genera el Buffer de un PDF para una compra.
 */
exports.generarPDFCompra = (compra, usuario) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 40, size: "A4" });
      const chunks = [];

      doc.on("data", (chunk) => chunks.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", (err) => reject(err));

      // Colores de marca
      const colorInk = "#0b1f33";     // Navy oscuro
      const colorCircuit = "#1f4e79"; // Navy medio
      const colorSignal = "#2e75b6";  // Azul
      const colorSpark = "#4cc9f0";   // Cian
      const colorPaper = "#f4f7fb";   // Gris-azul claro
      const colorMist = "#e4ecf6";    // Borde suave

      // 1. Encabezado / Logo
      const logo = obtenerRutaLogo();
      if (logo) {
        doc.image(logo, 40, 40, { height: 35 });
      } else {
        doc.font("Helvetica-Bold").fontSize(18).fillColor(colorCircuit).text("La Computadora Express", 40, 40);
      }

      // Caja metadata de la factura (Derecha)
      doc.rect(380, 35, 175, 75).fill(colorPaper);
      doc.rect(380, 35, 175, 75).stroke(colorMist);
      doc.fillColor(colorInk).font("Helvetica-Bold").fontSize(10).text("FACTURA DE VENTA", 390, 45);
      doc.font("Helvetica-Bold").fontSize(12).fillColor(colorSignal).text(`FAC-${compra._id.toString().substring(18).toUpperCase()}`, 390, 58);
      doc.font("Helvetica").fontSize(8).fillColor(colorInk).text(`Fecha: ${formatoFecha(compra.createdAt)}`, 390, 75);
      const estPago = (compra.estadoPago || "pendiente").toUpperCase();
      doc.fillColor(estPago === "PAGADO" ? "#059669" : "#d97706").font("Helvetica-Bold").text(`Estado: ${estPago}`, 390, 87);

      // Línea divisora
      doc.moveTo(40, 125).lineTo(555, 125).stroke(colorSignal);

      // 2. Información del Cliente y del Negocio (Grid de 2 columnas)
      doc.fillColor(colorInk).font("Helvetica-Bold").fontSize(9).text("CLIENTE", 40, 140);
      doc.font("Helvetica").fontSize(9);
      doc.text(`Nombre: ${usuario.nombre}`, 40, 155);
      doc.text(`Email: ${usuario.email}`, 40, 168);
      doc.text(`Método: ${compra.metodoEntrega === "envio" ? "Envío a Domicilio" : "Retirada en Local"}`, 40, 181);
      if (compra.metodoEntrega === "envio" && compra.direccion) {
        doc.text(`Dirección: ${compra.direccion}`, 40, 194);
      }

      doc.fillColor(colorInk).font("Helvetica-Bold").fontSize(9).text("PROVEEDOR", 320, 140);
      doc.font("Helvetica").fontSize(9);
      doc.text("La Computadora Express SAS", 320, 155);
      doc.text("Dirección: Cr 77a No.66-39 Villa Luz, Bogotá", 320, 168);
      doc.text("Contacto: +57 313 250 6003", 320, 181);
      doc.text("Bogotá D.C. - Colombia", 320, 194);

      // Línea divisora
      doc.moveTo(40, 220).lineTo(555, 220).stroke(colorMist);

      // 3. Tabla de Productos (Encabezados)
      doc.rect(40, 235, 515, 20).fill(colorInk);
      doc.fillColor("#ffffff").font("Helvetica-Bold").fontSize(8);
      doc.text("PRODUCTO", 50, 241);
      doc.text("CANTIDAD", 300, 241, { width: 60, align: "center" });
      doc.text("VALOR UNITARIO", 370, 241, { width: 90, align: "right" });
      doc.text("SUBTOTAL", 470, 241, { width: 80, align: "right" });

      let yPos = 265;
      doc.font("Helvetica").fontSize(9).fillColor(colorInk);

      // Listar productos
      compra.items.forEach((item) => {
        // Asegurar que no nos pasamos de página
        if (yPos > 700) {
          doc.addPage();
          yPos = 50;
        }
        
        doc.text(item.nombre, 50, yPos, { width: 230 });
        doc.text(item.cantidad.toString(), 300, yPos, { width: 60, align: "center" });
        doc.text(formatoPrecio(item.precio), 370, yPos, { width: 90, align: "right" });
        doc.text(formatoPrecio(item.precio * item.cantidad), 470, yPos, { width: 80, align: "right" });

        // Línea divisora sutil por ítem
        doc.moveTo(40, yPos + 18).lineTo(555, yPos + 18).stroke(colorMist);
        yPos += 28;
      });

      // 4. Totales (Alineado a la derecha en la parte inferior)
      if (yPos > 650) {
        doc.addPage();
        yPos = 50;
      }

      const totalX = 350;
      doc.rect(totalX, yPos + 10, 205, 75).fill(colorPaper);
      doc.rect(totalX, yPos + 10, 205, 75).stroke(colorMist);

      doc.fillColor(colorInk).font("Helvetica").fontSize(8);
      doc.text("Subtotal:", totalX + 15, yPos + 22);
      doc.text(formatoPrecio(compra.total), totalX + 110, yPos + 22, { width: 80, align: "right" });

      doc.text("Despacho:", totalX + 15, yPos + 37);
      doc.text(compra.metodoEntrega === "envio" ? "Gratis" : "Retiro local", totalX + 110, yPos + 37, { width: 80, align: "right" });

      doc.moveTo(totalX + 10, yPos + 52).lineTo(totalX + 195, yPos + 52).stroke(colorMist);

      doc.font("Helvetica-Bold").fontSize(10).fillColor(colorSignal).text("TOTAL:", totalX + 15, yPos + 60);
      doc.text(formatoPrecio(compra.total), totalX + 110, yPos + 60, { width: 80, align: "right" });

      // 5. Términos y Condiciones / Footer
      doc.fillColor(colorInk).font("Helvetica-Bold").fontSize(7).text("CONDICIONES DE VENTA Y GARANTÍA", 40, 720);
      doc.font("Helvetica").fontSize(6.5).fillColor(colorInk + "aa");
      doc.text("1. Todos los productos tecnológicos cuentan con la garantía oficial especificada en el empaque.", 40, 732);
      doc.text("2. Para hacer efectiva cualquier garantía sobre compras, es indispensable presentar esta factura en formato digital o impreso.", 40, 742);
      doc.text("3. La garantía cubre defectos de fábrica y no daños físicos por mala manipulación, humedad o sobrecargas eléctricas.", 40, 752);

      // Hecho en Bogotá
      doc.font("Helvetica-Oblique").fontSize(7).fillColor(colorSignal).text("Gracias por confiar en La Computadora Express - Servicio técnico premium en Bogotá", 40, 775, { align: "center" });

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
};

/**
 * Genera el Buffer de un PDF para una orden de servicio técnico (Recibo de Ingreso).
 */
exports.generarPDFServicio = (orden, usuario) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 40, size: "A4" });
      const chunks = [];

      doc.on("data", (chunk) => chunks.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", (err) => reject(err));

      // Colores de marca
      const colorInk = "#0b1f33";
      const colorCircuit = "#1f4e79";
      const colorSignal = "#2e75b6";
      const colorSpark = "#4cc9f0";
      const colorPaper = "#f4f7fb";
      const colorMist = "#e4ecf6";

      // 1. Encabezado / Logo
      const logo = obtenerRutaLogo();
      if (logo) {
        doc.image(logo, 40, 40, { height: 35 });
      } else {
        doc.font("Helvetica-Bold").fontSize(18).fillColor(colorCircuit).text("La Computadora Express", 40, 40);
      }

      // Caja metadata de soporte (Derecha)
      doc.rect(380, 30, 175, 80).fill(colorPaper);
      doc.rect(380, 30, 175, 80).stroke(colorMist);
      doc.fillColor(colorInk).font("Helvetica-Bold").fontSize(8).text("RECIBO DE SOPORTE TÉCNICO", 390, 38);
      doc.font("Helvetica-Bold").fontSize(11).fillColor(colorSignal).text(`ORD-${orden.numeroOrden}`, 390, 48);
      doc.font("Helvetica").fontSize(8).fillColor(colorInk).text(`Fecha: ${formatoFecha(orden.createdAt)}`, 390, 62);
      doc.text(`Estado: ${orden.estado.toUpperCase()}`, 390, 74);
      const estPago = (orden.estadoPago || "pendiente").toUpperCase();
      doc.fillColor(estPago === "PAGADO" ? "#059669" : "#d97706").font("Helvetica-Bold").text(`Pago: ${estPago}`, 390, 86);

      // Línea divisora
      doc.moveTo(40, 125).lineTo(555, 125).stroke(colorSignal);

      // 2. Información del Propietario y del Negocio (Grid de 2 columnas)
      doc.fillColor(colorInk).font("Helvetica-Bold").fontSize(9).text("PROPIETARIO DEL EQUIPO", 40, 140);
      doc.font("Helvetica").fontSize(9);
      doc.text(`Nombre / Propietario: ${usuario.nombre}`, 40, 155);
      doc.text(`Correo Registrado: ${orden.usuarioEmail}`, 40, 168);
      doc.text(`Ciudad de servicio: Bogotá D.C.`, 40, 181);

      doc.fillColor(colorInk).font("Helvetica-Bold").fontSize(9).text("TALLER AUTORIZADO", 320, 140);
      doc.font("Helvetica").fontSize(9);
      doc.text("La Computadora Express SAS", 320, 155);
      doc.text("Dirección: Cr 77a No.66-39 Villa Luz, Bogotá", 320, 168);
      doc.text("Línea de soporte: +57 313 250 6003", 320, 181);
      doc.text("Email: soporte@computadoraexpress.com", 320, 194);

      // Línea divisora
      doc.moveTo(40, 220).lineTo(555, 220).stroke(colorMist);

      // 3. Ficha Técnica de la Reparación (Box central)
      doc.rect(40, 235, 515, 110).fill(colorPaper);
      doc.rect(40, 235, 515, 110).stroke(colorMist);

      doc.fillColor(colorInk).font("Helvetica-Bold").fontSize(9).text("FICHA TÉCNICA DE SOPORTE", 55, 248);
      
      doc.font("Helvetica-Bold").fontSize(8.5).text("Equipo / Dispositivo:", 55, 270);
      doc.font("Helvetica").fontSize(8.5).text(orden.equipo, 180, 270);

      doc.font("Helvetica-Bold").fontSize(8.5).text("Categoría:", 55, 283);
      doc.font("Helvetica").fontSize(8.5).text(orden.categoria.toUpperCase(), 180, 283);

      doc.font("Helvetica-Bold").fontSize(8.5).text("Falla / Diagnóstico:", 55, 296);
      doc.font("Helvetica").fontSize(8.5).text(orden.descripcion, 180, 296, { width: 350 });

      // 4. Plazos y Costos
      doc.moveTo(40, 360).lineTo(555, 360).stroke(colorMist);

      const boxWidth = 245;
      // Box de plazo
      doc.rect(40, 375, boxWidth, 60).fill(colorPaper);
      doc.rect(40, 375, boxWidth, 60).stroke(colorMist);
      doc.fillColor(colorInk).font("Helvetica-Bold").fontSize(8).text("ENTREGA ESTIMADA", 50, 385);
      doc.font("Helvetica-Bold").fontSize(10).fillColor(colorCircuit).text(orden.tiempoEstimado, 50, 405);

      // Box de costo
      doc.rect(310, 375, boxWidth, 60).fill(colorPaper);
      doc.rect(310, 375, boxWidth, 60).stroke(colorMist);
      doc.fillColor(colorInk).font("Helvetica-Bold").fontSize(8).text("COSTO ESTIMADO DE SERVICIO", 320, 385);
      doc.font("Helvetica-Bold").fontSize(10).fillColor(colorSignal).text(
        orden.precioAproximado > 0 ? formatoPrecio(orden.precioAproximado) : "Según diagnóstico",
        320,
        405
      );

      // 5. Cláusulas de Servicio Técnico y Garantía
      doc.fillColor(colorInk).font("Helvetica-Bold").fontSize(7.5).text("CLÁUSULAS DEL SERVICIO TÉCNICO Y GARANTÍA", 40, 460);
      doc.font("Helvetica").fontSize(7).fillColor(colorInk + "dd");
      
      const clausulas = [
        "1. RESPONSABILIDAD DE INFORMACIÓN: El cliente declara que el equipo ingresa sin copia de seguridad de datos. La empresa NO se hace responsable por pérdidas de software, datos personales o licencias durante el diagnóstico o reparación.",
        "2. DIAGNÓSTICO: La revisión inicial y diagnóstico básico son gratuitos y no obligan al cliente a realizar la reparación. Todo arreglo requiere aprobación escrita del costo.",
        "3. PLAZO DE ABANDONO: Todo equipo no retirado después de los noventa (90) días calendario de haber sido notificado como listo, se considerará legalmente declarado en abandono y pasará a ser propiedad del local para cubrir costos de repuestos y bodegaje.",
        "4. GARANTÍA: Las reparaciones mecánicas y electrónicas cuentan con tres (3) meses de garantía a partir de la fecha de entrega física. La garantía cubre únicamente los repuestos y componentes reemplazados.",
        "5. RECLAMACIÓN: Para la devolución y entrega del equipo, el propietario debe presentar este recibo (impreso o en su celular) junto con su documento de identidad."
      ];

      let yClausula = 475;
      clausulas.forEach((cl) => {
        doc.text(cl, 40, yClausula, { width: 515, align: "justify" });
        yClausula += doc.heightOfString(cl, { width: 515 }) + 6;
      });

      // Firma digital del local en el pie
      doc.font("Helvetica-Bold").fontSize(8.5).fillColor(colorCircuit).text("La Computadora Express", 40, 715, { align: "center" });
      doc.font("Helvetica").fontSize(7.5).fillColor(colorInk).text("Soporte Técnico Especializado en Computadores y Portátiles", 40, 727, { align: "center" });

      // Hecho en Bogotá
      doc.font("Helvetica-Oblique").fontSize(7).fillColor(colorSignal).text("Villa Luz, Bogotá, Colombia — Línea WhatsApp: +57 313 250 6003", 40, 775, { align: "center" });

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
};
