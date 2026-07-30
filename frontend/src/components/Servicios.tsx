import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Wrench, Smartphone, Monitor, Laptop, Tv, Printer } from "lucide-react";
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
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {servicios.map((s, i) => {
            const Icon = ICONS[s.icono] ?? Wrench;
            return (
              <motion.div
                key={s._id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.5, delay: (i % 3) * 0.08 }}
                className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-mist bg-white p-7 transition-shadow hover:shadow-[0_20px_45px_-25px_rgba(31,78,121,0.35)]"
              >
                <div>
                  <div className="mb-6 flex h-11 w-11 items-center justify-center rounded-xl bg-mist text-circuit transition-colors group-hover:bg-circuit group-hover:text-paper">
                    <Icon size={20} strokeWidth={2} />
                  </div>

                  <p className="mb-1 font-mono text-[11px] uppercase tracking-wide text-signal">
                    {CATEGORY_MAP_TO_UI[s.categoria] ?? s.categoria}
                  </p>
                  <h3 className="mb-2 line-clamp-1 font-display text-lg font-semibold text-ink">
                    {s.nombre}
                  </h3>
                  <p className="mb-6 line-clamp-3 text-sm leading-relaxed text-ink/55 min-h-[3.75rem]">
                    {s.descripcion}
                  </p>
                </div>

                <div className="flex items-center justify-between border-t border-mist pt-4 mt-auto">
                  <div>
                    <p className="font-mono text-base text-ink">
                      {s.precioAproximado > 0 ? formatoPrecio(s.precioAproximado) : "Según diagnóstico"}
                    </p>
                    <p className="font-mono text-[10px] uppercase text-ink/35">
                      {s.precioAproximado > 0 ? `desde · ${s.tiempoEstimado}` : `tiempo · ${s.tiempoEstimado}`}
                    </p>
                  </div>
                  <button
                    onClick={() => handleCotizar(s.nombre)}
                    className="cursor-pointer text-sm font-medium text-signal transition-colors hover:text-circuit"
                  >
                    Cotizar →
                  </button>
                </div>
              </motion.div>
            );
          })}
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
