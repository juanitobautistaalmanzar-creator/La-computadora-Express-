import { motion } from "motion/react";
import { whatsappLink } from "../lib/whatsapp";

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
            servicio técnico · Bogotá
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

function TicketDiagnostico() {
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
          <span className="h-2 w-2 rounded-full bg-spark" />
        </div>

        <div className="space-y-5 px-6 py-6">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs text-ink/40">N.º</span>
            <span className="font-mono text-lg font-medium text-ink">ORD-1042</span>
          </div>

          <div className="flex items-center justify-between">
            <span className="font-mono text-xs text-ink/40">equipo</span>
            <span className="text-sm text-ink">Portátil · 15"</span>
          </div>

          <div className="flex items-center justify-between">
            <span className="font-mono text-xs text-ink/40">estado</span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-spark/15 px-3 py-1 font-mono text-xs text-circuit">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-signal" />
              en diagnóstico
            </span>
          </div>

          {/* barras tipo código de barras */}
          <div className="flex h-8 items-end gap-[3px] pt-2">
            {Array.from({ length: 28 }).map((_, i) => (
              <span
                key={i}
                className="bg-ink/70"
                style={{
                  width: 2,
                  height: `${8 + ((i * 37) % 24)}px`,
                  opacity: i % 5 === 0 ? 0.9 : 0.35,
                }}
              />
            ))}
          </div>

          <div className="flex items-center justify-between border-t border-mist pt-4 font-mono text-xs text-ink/40">
            <span>entrega estimada</span>
            <span className="text-ink">1–2 días</span>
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
        className="absolute -bottom-5 -left-6 rounded-xl border border-mist bg-white px-4 py-2.5 shadow-lg"
      >
        <p className="font-mono text-[10px] uppercase tracking-wide text-ink/40">garantía</p>
        <p className="text-sm font-medium text-ink">3 meses incluidos</p>
      </motion.div>
    </motion.div>
  );
}
