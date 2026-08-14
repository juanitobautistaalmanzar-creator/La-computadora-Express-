import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Wrench, Smartphone, Monitor, Laptop, Tv, Printer, Sparkles, RotateCcw } from "lucide-react";
import { whatsappLink } from "../lib/whatsapp";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3000";

const ICONS: Record<string, React.ComponentType<{ size?: number; strokeWidth?: number }>> = {
  cel: Smartphone,
  pc: Monitor,
  port: Laptop,
  tv: Tv,
  imp: Printer,
  wrench: Wrench,
};

const CATEGORY_MAP_TO_UI: Record<string, string> = {
  celulares: "Celulares",
  computadores: "Computadores",
  portatiles: "Portátiles",
  televisores: "Televisores",
  impresoras: "Impresoras",
  otros: "Otros",
};

type ServicioDB = {
  _id: string;
  nombre: string;
  descripcion: string;
  categoria: string;
  precioAproximado: number;
  icono: string;
  tiempoEstimado: string;
  activo: boolean;
};

export default function Servicios() {
  const { usuario } = useAuth();
  const navigate = useNavigate();

  const [servicios, setServicios] = useState<ServicioDB[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    async function cargarServicios() {
      try {
        setCargando(true);
        setError(false);
        const res = await fetch(`${API_URL}/api/servicios`);
        const data = await res.json();
        if (data.exito) {
          setServicios(data.servicios.filter((s: ServicioDB) => s.activo));
        } else {
          setError(true);
        }
      } catch (err) {
        console.error("Error al cargar servicios:", err);
        setError(true);
      } finally {
        setCargando(false);
      }
    }
    cargarServicios();
  }, []);

  useEffect(() => {
    const handleEnfocar = (e: Event) => {
      const { servicioId } = (e as CustomEvent).detail;
      setTimeout(() => {
        const el = document.getElementById(`servicio-${servicioId}`);
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "center" });
          el.classList.add("highlight-card");
          setTimeout(() => {
            el.classList.remove("highlight-card");
          }, 2000);
        }
      }, 200);
    };

    window.addEventListener("enfocar-servicio", handleEnfocar);
    return () => window.removeEventListener("enfocar-servicio", handleEnfocar);
  }, []);

  useEffect(() => {
    const pendingFocus = sessionStorage.getItem("enfocar_servicio_id");
    if (pendingFocus && servicios.length > 0) {
      sessionStorage.removeItem("enfocar_servicio_id");
      setTimeout(() => {
        const el = document.getElementById(`servicio-${pendingFocus}`);
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "center" });
          el.classList.add("highlight-card");
          setTimeout(() => {
            el.classList.remove("highlight-card");
          }, 2000);
        }
      }, 350);
    }
  }, [servicios]);

  const handleCotizar = (sNombre: string) => {
    if (!usuario) {
      // Exigir inicio de sesión
      navigate(`/login?redirect=${encodeURIComponent("/#servicios")}`);
      return;
    }
    // Redirigir a WhatsApp si ya está logueado
    const link = whatsappLink(
      `Hola, soy ${usuario.nombre}. Quiero cotizar el servicio técnico de: ${sNombre}`
    );
    window.open(link, "_blank", "noreferrer");
  };

  const formatoPrecio = (valor: number) => {
    return new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      minimumFractionDigits: 0,
    }).format(valor);
  };

  return (
    <section id="servicios" className="mx-auto max-w-7xl px-6 py-24 md:px-10">
      <SectionHeading
        eyebrow="qué reparamos"
        title="Un técnico para cada equipo"
        description="Diagnóstico sin costo antes de aprobar cualquier reparación."
      />

      {cargando ? (
        <div className="flex h-40 items-center justify-center">
          <p className="text-ink/60 animate-pulse">Cargando servicios...</p>
        </div>
      ) : error ? (
        <div className="flex h-40 items-center justify-center rounded-2xl border border-red-100 bg-red-50 p-6 text-red-600">
          <p>No se pudo conectar con el servidor para cargar los servicios.</p>
        </div>
      ) : servicios.length === 0 ? (
        <div className="flex h-40 items-center justify-center">
          <p className="text-ink/60">No hay servicios disponibles en este momento.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {servicios.map((s, i) => (
            <TarjetaServicio
              key={s._id}
              s={s}
              i={i}
              handleCotizar={handleCotizar}
              formatoPrecio={formatoPrecio}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.5 }}
      className="mb-12 max-w-xl"
    >
      <p className="mb-3 font-mono text-xs uppercase tracking-widest text-signal">{eyebrow}</p>
      <h2 className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
        {title}
      </h2>
      {description && <p className="mt-3 text-ink/55">{description}</p>}
    </motion.div>
  );
}

function TarjetaServicio({
  s,
  i,
  handleCotizar,
  formatoPrecio,
}: {
  s: ServicioDB;
  i: number;
  handleCotizar: (nombre: string) => void;
  formatoPrecio: (valor: number) => string;
}) {
  const [isFlipped, setIsFlipped] = useState(false);
  const Icon = ICONS[s.icono] ?? Wrench;

  return (
    <motion.div
      id={`servicio-${s._id}`}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.5, delay: (i % 3) * 0.08 }}
      className="w-full h-[310px] [perspective:1000px]"
    >
      <motion.div
        className="relative w-full h-full"
        style={{ transformStyle: "preserve-3d" }}
        animate={{ rotateY: isFlipped ? 180 : 0 }}
        transition={{ duration: 0.6, ease: [0.25, 1, 0.5, 1] }}
      >
        {/* CARA FRONTAL */}
        <div
          className="absolute inset-0 w-full h-full flex flex-col justify-between overflow-hidden rounded-2xl border border-mist bg-white p-7"
          style={{ backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden" }}
        >
          <div>
            <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-mist text-circuit transition-colors group-hover:bg-circuit group-hover:text-paper">
              <Icon size={20} strokeWidth={2} />
            </div>

            <p className="mb-1 font-mono text-[11px] uppercase tracking-wide text-signal">
              {CATEGORY_MAP_TO_UI[s.categoria] ?? s.categoria}
            </p>
            <h3 className="mb-2 line-clamp-1 font-display text-lg font-semibold text-ink">
              {s.nombre}
            </h3>
            <p className="line-clamp-2 text-xs leading-relaxed text-ink/55">
              {s.descripcion}
            </p>
          </div>

          <div className="flex gap-2 border-t border-mist pt-4 mt-auto">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsFlipped(true);
              }}
              className="flex flex-1 items-center justify-center gap-1 rounded-full border border-mist bg-white py-2.5 text-xs font-semibold text-ink transition-colors hover:bg-mist cursor-pointer"
            >
              <Sparkles size={13} className="text-signal animate-pulse" />
              Ver más
            </button>
            <button
              type="button"
              onClick={() => handleCotizar(s.nombre)}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-ink py-2.5 text-xs font-semibold text-paper transition-opacity hover:opacity-90 cursor-pointer"
            >
              Cotizar
            </button>
          </div>
        </div>

        {/* CARA TRASERA */}
        <div
          className="absolute inset-0 w-full h-full flex flex-col justify-between overflow-hidden rounded-2xl bg-circuit p-6 text-white"
          style={{
            backfaceVisibility: "hidden",
            WebkitBackfaceVisibility: "hidden",
            transform: "rotateY(180deg)",
            WebkitTransform: "rotateY(180deg)",
          }}
        >
          {/* Header de la parte trasera */}
          <div className="flex items-start justify-between">
            <div>
              <span className="font-mono text-[9px] uppercase tracking-widest text-spark">
                {CATEGORY_MAP_TO_UI[s.categoria] ?? s.categoria}
              </span>
              <h3 className="font-display text-base font-bold text-white line-clamp-1 leading-snug">
                {s.nombre}
              </h3>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsFlipped(false);
              }}
              className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors cursor-pointer"
              title="Volver"
            >
              <RotateCcw size={12} />
            </button>
          </div>

          {/* Detalles */}
          <div className="my-3 flex-1 overflow-y-auto pr-1">
            <p className="text-[10px] font-mono uppercase tracking-wider text-spark/70 mb-1">
              Precio Estimado:
            </p>
            <p className="text-sm font-semibold text-white font-mono mb-3">
              {s.precioAproximado > 0 ? formatoPrecio(s.precioAproximado) : "Según diagnóstico"}
            </p>

            <p className="text-[10px] font-mono uppercase tracking-wider text-spark/70 mb-1">
              Plazo de Entrega:
            </p>
            <p className="text-xs text-white mb-3">
              {s.tiempoEstimado}
            </p>

            <p className="text-[10px] font-mono uppercase tracking-wider text-spark/70 mb-1">
              Descripción Completa:
            </p>
            <p className="text-[11px] text-white/90 leading-relaxed font-sans">
              {s.descripcion}
            </p>
          </div>

          {/* Botón trasero de cotización */}
          <div className="border-t border-white/15 pt-3">
            <button
              type="button"
              onClick={() => handleCotizar(s.nombre)}
              className="flex w-full items-center justify-center gap-1.5 rounded-full bg-white py-2 text-xs font-semibold text-circuit transition-colors hover:bg-white/90 cursor-pointer"
            >
              Cotizar en WhatsApp
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
