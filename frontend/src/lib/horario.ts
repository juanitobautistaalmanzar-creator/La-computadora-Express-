/**
 * Utilidad para validar el horario de atención oficial de La Computadora Express:
 * Lunes a Sábado de 9:00 AM a 8:00 PM (Hora de Colombia UTC-5).
 */
export function estaEnHorarioAtencion(): boolean {
  const ahora = new Date();
  // Bogotá es UTC-5 constante sin cambio de horario estacional
  const utcOffsetMinutes = -300; // -5 horas * 60 mins
  const bogotaTime = new Date(ahora.getTime() + (ahora.getTimezoneOffset() + utcOffsetMinutes) * 60000);

  const diaSemana = bogotaTime.getDay(); // 0: Domingo, 1: Lunes, ..., 6: Sábado
  const hora = bogotaTime.getHours();

  // Domingo cerrado (diaSemana === 0)
  if (diaSemana === 0) {
    return false;
  }

  // De 9:00 AM (9) hasta las 8:00 PM (20:00 cierre)
  if (hora >= 9 && hora < 20) {
    return true;
  }

  return false;
}

export function obtenerMensajeHorario(): string {
  const ahora = new Date();
  const utcOffsetMinutes = -300;
  const bogotaTime = new Date(ahora.getTime() + (ahora.getTimezoneOffset() + utcOffsetMinutes) * 60000);
  const diaSemana = bogotaTime.getDay();

  if (diaSemana === 0) {
    return "Hoy domingo estamos fuera de horario de atención en tienda. Puedes registrar tu pedido o cotización y lo procesaremos a primera hora el lunes a las 9:00 AM.";
  }

  return "En este momento estamos fuera del horario de atención física (Lunes a Sábado de 9:00 AM a 8:00 PM). Puedes registrar tu pedido o consulta y lo procesaremos a las 9:00 AM del siguiente día hábil.";
}
