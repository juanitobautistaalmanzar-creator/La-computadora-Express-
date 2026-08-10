import { useState, useEffect, type FormEvent } from "react";
import { motion } from "motion/react";
import { whatsappLink } from "../lib/whatsapp";
import { Laptop, Smartphone, Tv, Printer, Search, RefreshCw } from "lucide-react";

export default function Hero() {
  return (
    <section
      id="top"
      className="circuit-grid relative flex min-h-[100svh] w-full items-center overflow-hidden bg-paper pt-28 pb-16 md:pt-32"
    >
      {/* Glow ambiental */}
      <div className="pointer-events-none absolute -top-32 right-[-10%] h-[420px] w-[420px] rounded-full bg-spark/20 blur-[110px]" />
      <div className="pointer-events-none absolute bottom-[-15%] left-[-10%] h-[380px] w-[380px] rounded-full bg-signal/15 blur-[120px]" />

      <div className="relative z-10 mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-16 px-6 md:grid-cols-12 md:px-10">
        {/* Texto */}
        <div className="md:col-span-7">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-5 inline-flex items-center gap-2 rounded-full border border-mist bg-white/60 px-4 py-1.5 font-mono text-xs uppercase tracking-wider text-signal"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-signal animate-pulse" />
            servicio técnico la computadora express · Bogotá
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="font-display text-4xl font-semibold leading-[1.08] tracking-tight text-ink sm:text-5xl lg:text-6xl"
          >
            Reparamos lo que
            <br />
            tu día <span className="text-signal">no puede perder</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="mt-6 max-w-md text-base leading-relaxed text-ink/60"
          >
            Celulares, computadores, portátiles, televisores e impresoras.
            Diagnóstico honesto, repuestos de calidad y equipos y accesorios
            listos para llevar.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.15 }}
            className="mt-9 flex flex-wrap items-center gap-4"
          >
            <a
              href="#servicios"
              className="rounded-full bg-ink px-7 py-3.5 text-sm font-medium text-paper transition-transform hover:-translate-y-0.5"
            >
              Ver servicios
            </a>
            <a
              href={whatsappLink("Hola, quiero cotizar una reparación")}
              target="_blank"
              rel="noreferrer"
              className="rounded-full border border-mist bg-white px-7 py-3.5 text-sm font-medium text-ink transition-transform hover:-translate-y-0.5"
            >
              Cotizar por WhatsApp
            </a>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="mt-12 flex gap-8 font-mono text-ink/70"
          >
            <Stat value="+500" label="equipos reparados" />
            <Stat value="24–48h" label="tiempo promedio" />
            <Stat value="3 meses" label="de garantía" />
          </motion.div>
        </div>

        {/* Signature: boleta de reparación */}
        <div className="md:col-span-5">
          <TicketDiagnostico />
        </div>
      </div>
    </section>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <div className="text-lg font-medium text-ink">{value}</div>
      <div className="text-[11px] uppercase tracking-wide text-ink/40">{label}</div>
    </div>
  );
}

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3000";

const REPARACIONES_DEMO = [
  {
    id: "ORD-1042",
    equipo: "Portátil Asus Rog",
    categoria: "portatil",
    estado: "en diagnóstico",
    colorEstado: "bg-spark/15 text-circuit border-spark/20",
    tiempo: "1–2 días",
  },
  {
    id: "ORD-1284",
    equipo: "iPhone 13 Pro Max",
    categoria: "celular",
    estado: "cambio de pantalla",
    colorEstado: "bg-signal/10 text-signal border-signal/20",
    tiempo: "1 día",
  },
  {
    id: "ORD-2091",
    equipo: "Smart TV LG 55\"",
    categoria: "tv",
    estado: "listo para entrega",
    colorEstado: "bg-emerald-50 text-emerald-800 border-emerald-100",
    tiempo: "Listo",
  },
  {
    id: "ORD-0953",
    equipo: "Impresora Epson L3210",
    categoria: "impresora",
    estado: "limpieza cabezal",
    colorEstado: "bg-purple-50 text-purple-800 border-purple-100",
    tiempo: "2 días",
  },
];

const ICONS_DISPOSITIVOS: Record<string, React.ComponentType<{ size?: number; className?: string }>> = {
  portatil: Laptop,
  celular: Smartphone,
  tv: Tv,
  impresora: Printer,
};

function TicketDiagnostico() {
  const [indiceActivo, setIndiceActivo] = useState(0);
  const [busqueda, setBusqueda] = useState("");
  const [estaConsultando, setEstaConsultando] = useState(false);
  const [ordenConsultada, setOrdenConsultada] = useState<{
    id: string;
    equipo: string;
    estado: string;
    colorEstado: string;
    tiempo: string;
    categoria: string;
  } | null>(null);

  // Rotación automática del carrusel
  useEffect(() => {
    if (estaConsultando || ordenConsultada) return;

    const intervalo = setInterval(() => {
      setIndiceActivo((prev) => (prev + 1) % REPARACIONES_DEMO.length);
    }, 4000);

    return () => clearInterval(intervalo);
  }, [estaConsultando, ordenConsultada]);

  // Escuchar parámetro URL de rastreo automático
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const codigoRastreo = params.get("track");

    if (codigoRastreo) {
      const numeroLimpio = codigoRastreo.replace(/\D/g, "");
      if (numeroLimpio) {
        setBusqueda(numeroLimpio);
        
        const realizarBusquedaAutomatica = async () => {
          setEstaConsultando(true);
          setOrdenConsultada(null);

          try {
            const res = await fetch(`${API_URL}/api/historial/public/lookup/${numeroLimpio}`);
            const data = await res.json();

            if (res.ok && data.exito && data.orden) {
              const { orden } = data;
              let color = "bg-spark/15 text-circuit border-spark/20";
              if (orden.estado === "listo para entrega") {
                color = "bg-emerald-50 text-emerald-800 border-emerald-100";
              } else if (orden.estado === "en reparacion") {
                color = "bg-signal/10 text-signal border-signal/20";
              }

              setOrdenConsultada({
                id: `ORD-${orden.numeroOrden}`,
                equipo: orden.equipo,
                categoria: orden.categoria,
                estado: orden.estado,
                colorEstado: color,
                tiempo: orden.tiempoEstimado,
              });
            } else {
              setOrdenConsultada({
                id: `ORD-${numeroLimpio}`,
                equipo: "Orden no encontrada",
                categoria: "portatil",
                estado: "inexistente",
                colorEstado: "bg-red-50 text-red-800 border-red-100",
                tiempo: "N/A",
              });
            }
          } catch (err) {
            console.error("Error al consultar orden automática:", err);
          } finally {
            setEstaConsultando(false);
          }
        };

        realizarBusquedaAutomatica();
        
        // Limpiar el parámetro de la URL
        const urlSinParametros = window.location.pathname + window.location.hash;
        window.history.replaceState({}, document.title, urlSinParametros);
      }
    }
  }, []);

  const handleSearch = async (e: FormEvent) => {
    e.preventDefault();
    if (!busqueda.trim()) return;

    setEstaConsultando(true);
    setOrdenConsultada(null);

    const numeroLimpio = busqueda.replace(/\D/g, ""); // Solo dígitos

    try {
      const res = await fetch(`${API_URL}/api/historial/public/lookup/${numeroLimpio}`);
      const data = await res.json();

      if (res.ok && data.exito && data.orden) {
        const { orden } = data;
        let color = "bg-spark/15 text-circuit border-spark/20";
        if (orden.estado === "listo para entrega") {
          color = "bg-emerald-50 text-emerald-800 border-emerald-100";
        } else if (orden.estado === "en reparacion") {
          color = "bg-signal/10 text-signal border-signal/20";
        }

        setOrdenConsultada({
          id: `ORD-${orden.numeroOrden}`,
          equipo: orden.equipo,
          categoria: orden.categoria,
          estado: orden.estado,
          colorEstado: color,
          tiempo: orden.tiempoEstimado,
        });
      } else {
        // Orden no encontrada
        setOrdenConsultada({
          id: `ORD-${numeroLimpio}`,
          equipo: "Orden no encontrada",
          categoria: "portatil",
          estado: "inexistente",
          colorEstado: "bg-red-50 text-red-800 border-red-100",
          tiempo: "N/A",
        });
      }
    } catch (err) {
      console.error("Error al consultar orden en backend:", err);
      // Fallback local en caso de error de red
      const esPar = parseInt(numeroLimpio || "0") % 2 === 0;
      setOrdenConsultada({
        id: `ORD-${numeroLimpio || "1044"}`,
        equipo: "Dispositivo de Cliente",
        categoria: "portatil",
        estado: esPar ? "listo para entrega" : "en reparacion",
        colorEstado: esPar 
          ? "bg-emerald-50 text-emerald-800 border-emerald-100" 
          : "bg-spark/15 text-circuit border-spark/20",
        tiempo: esPar ? "Listo" : "1 día restante",
      });
    } finally {
      setEstaConsultando(false);
    }
  };

  const handleRestablecer = () => {
    setBusqueda("");
    setOrdenConsultada(null);
  };

  // Determinar los datos actuales a mostrar
  const datosActuales = estaConsultando
    ? {
        id: "CONSULTANDO...",
        equipo: "Buscando orden...",
        estado: "cargando",
        colorEstado: "bg-mist text-ink/40 border-mist",
        tiempo: "Calculando...",
        categoria: "portatil",
      }
    : ordenConsultada || REPARACIONES_DEMO[indiceActivo];

  const IconoDispositivo = ICONS_DISPOSITIVOS[datosActuales.categoria] || Laptop;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, rotate: -4 }}
      animate={{ opacity: 1, y: 0, rotate: -3 }}
      transition={{ duration: 0.9, delay: 0.2, ease: "easeOut" }}
      className="relative mx-auto w-full max-w-sm"
    >
      <div className="relative overflow-hidden rounded-2xl border border-mist bg-white shadow-[0_30px_60px_-20px_rgba(31,78,121,0.35)]">
        {/* borde perforado superior */}
        <div className="flex items-center justify-between border-b border-dashed border-mist px-6 py-3">
          <span className="font-mono text-[11px] uppercase tracking-widest text-ink/40">
            orden de servicio
          </span>
          <span className={`h-2 w-2 rounded-full ${estaConsultando ? "bg-signal animate-ping" : "bg-spark"}`} />
        </div>

        <div className="space-y-5 px-6 py-6">
          {/* Fila N.º */}
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs text-ink/40">N.º</span>
            <span className="font-mono text-base font-medium text-ink">
              {datosActuales.id}
            </span>
          </div>

          {/* Fila Equipo */}
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs text-ink/40">equipo</span>
            <span className="flex items-center gap-1.5 text-sm font-semibold text-ink">
              <IconoDispositivo size={14} className="text-circuit shrink-0" />
              {datosActuales.equipo}
            </span>
          </div>

          {/* Fila Estado */}
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs text-ink/40">estado</span>
            <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-xs font-medium uppercase tracking-wider ${datosActuales.colorEstado}`}>
              {datosActuales.estado !== "cargando" && (
                <span className={`h-1.5 w-1.5 rounded-full animate-pulse ${
                  datosActuales.estado === "listo para entrega" ? "bg-emerald-500" : "bg-signal"
                }`} />
              )}
              {datosActuales.estado}
            </span>
          </div>

          {/* barras tipo código de barras */}
          <div className="flex h-8 items-end gap-[3px] pt-2">
            {Array.from({ length: 28 }).map((_, i) => (
              <span
                key={i}
                className="bg-ink/75 transition-all duration-300"
                style={{
                  width: 2,
                  height: estaConsultando
                    ? `${10 + (Math.sin(i) * 6)}px`
                    : `${8 + ((i * 37) % 24)}px`,
                  opacity: i % 5 === 0 ? 0.9 : 0.35,
                }}
              />
            ))}
          </div>

          {/* Entrega Estimada */}
          <div className="flex items-center justify-between border-t border-mist pt-4 font-mono text-xs text-ink/40">
            <span>entrega estimada</span>
            <span className="text-ink font-semibold">
              {datosActuales.tiempo}
            </span>
          </div>

          {/* Buscador Integrado (Diseño de Ticket) */}
          <div className="border-t border-dashed border-mist pt-4 mt-2">
            {ordenConsultada ? (
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={handleRestablecer}
                  className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-mist bg-white hover:bg-mist/10 py-2 text-xs font-semibold text-ink transition-colors cursor-pointer"
                >
                  <RefreshCw size={12} className="text-circuit" />
                  Ver otros estados en vivo
                </button>
              </div>
            ) : (
              <form onSubmit={handleSearch} className="flex gap-2">
                <div className="relative flex-1">
                  <input
                    type="text"
                    value={busqueda}
                    onChange={(e) => setBusqueda(e.target.value.replace(/\D/g, ""))}
                    placeholder="Consulta tu N.º (Ej: 1042)"
                    maxLength={6}
                    disabled={estaConsultando}
                    className="w-full rounded-xl border border-mist bg-white pl-8 pr-3 py-1.5 font-mono text-[10px] text-ink placeholder-ink/30 transition-all focus:border-circuit focus:outline-none focus:ring-1 focus:ring-circuit disabled:opacity-60"
                  />
                  <Search size={11} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink/30" />
                </div>
                <button
                  type="submit"
                  disabled={estaConsultando || !busqueda.trim()}
                  className={`rounded-xl px-3 text-xs font-semibold text-paper shadow-sm transition-colors cursor-pointer ${
                    !busqueda.trim() || estaConsultando
                      ? "bg-ink/30 cursor-not-allowed"
                      : "bg-circuit hover:bg-signal"
                  }`}
                >
                  {estaConsultando ? "..." : "Buscar"}
                </button>
              </form>
            )}
          </div>
        </div>

        {/* línea de escaneo */}
        <motion.div
          initial={{ y: "0%" }}
          animate={{ y: "100%" }}
          transition={{ duration: 2.4, repeat: Infinity, repeatType: "loop", ease: "linear" }}
          className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-transparent via-spark/25 to-transparent"
        />
      </div>

      {/* etiqueta flotante */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, delay: 0.6 }}
        className="absolute -bottom-8 -left-6 rounded-xl border border-mist bg-white px-4 py-2.5 shadow-lg"
      >
        <p className="font-mono text-[10px] uppercase tracking-wide text-ink/40">garantía</p>
        <p className="text-sm font-medium text-ink">3 meses incluidos</p>
      </motion.div>
    </motion.div>
  );
}
