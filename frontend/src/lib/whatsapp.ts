const WHATSAPP_NUMBER = "573132506003";

export function whatsappLink(mensaje: string) {
  const texto = encodeURIComponent(mensaje);
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${texto}`;
}
