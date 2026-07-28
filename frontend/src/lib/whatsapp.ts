const WHATSAPP_NUMBER = "573000000000"; // TODO: reemplazar por el número real del negocio

export function whatsappLink(mensaje: string) {
  const texto = encodeURIComponent(mensaje);
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${texto}`;
}
