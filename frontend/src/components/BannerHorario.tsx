import { useState } from "react";
import { Clock, X } from "lucide-react";
import { estaEnHorarioAtencion, obtenerMensajeHorario } from "../lib/horario";

export default function BannerHorario() {
  const [cerradoManual, setCerradoManual] = useState(false);
  const estaAbierto = estaEnHorarioAtencion();

  if (estaAbierto || cerradoManual) {
    return null;
  }

  return (
    <div className="bg-circuit/95 backdrop-blur-md px-4 py-2 text-white text-xs font-medium border-b border-white/10 shadow-sm relative z-[55]">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <Clock size={14} className="shrink-0 text-spark animate-pulse" />
          <span className="line-clamp-1">
            <strong className="font-semibold text-spark">Horario de atención:</strong> Lunes a Sábado 9:00 AM – 8:00 PM. {obtenerMensajeHorario()}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setCerradoManual(true)}
          className="shrink-0 rounded-full p-1 hover:bg-white/15 transition-colors cursor-pointer"
          title="Cerrar aviso"
        >
          <X size={14} />
        </button>
      </div>
    </div>
  );
}
