import { motion } from "motion/react";
import { SectionHeading } from "./Servicios";
import { Star, ExternalLink } from "lucide-react";

const TESTIMONIOS = [
  {
    nombre: "Laura M.",
    equipo: "iPhone con pantalla rota",
    texto:
      "Me arreglaron el celular en un día y me explicaron todo antes de cobrar. Quedó como nuevo.",
  },
  {
    nombre: "Camilo R.",
    equipo: "Portátil que no encendía",
    texto:
      "Pensé que tocaba comprar uno nuevo. Era la fuente y me lo dejaron funcionando por una fracción del precio.",
  },
  {
    nombre: "Diana P.",
    equipo: "TV sin imagen",
    texto:
      "Diagnóstico rápido y honesto. Me dijeron el costo real antes de empezar, sin cobros escondidos.",
  },
];

export default function Testimonios() {
  return (
    <section className="mx-auto max-w-7xl px-6 py-24 md:px-10">
      <SectionHeading eyebrow="clientes" title="Lo que dicen quienes ya pasaron por acá" />

      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {TESTIMONIOS.map((t, i) => (
          <motion.blockquote
            key={t.nombre}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.5, delay: i * 0.08 }}
            className="rounded-2xl border border-mist bg-white p-7"
          >
            <p className="text-sm leading-relaxed text-ink/70">“{t.texto}”</p>
            <footer className="mt-6 border-t border-mist pt-4">
              <p className="text-sm font-medium text-ink">{t.nombre}</p>
              <p className="font-mono text-[11px] uppercase tracking-wide text-ink/40">
                {t.equipo}
              </p>
            </footer>
          </motion.blockquote>
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.4, delay: 0.25 }}
        className="mt-12 flex justify-center"
      >
        <a
          href="https://share.google/1Dj3rZ0AKiBbTEU0W"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 rounded-full border border-mist/80 bg-white hover:bg-mist/10 hover:border-ink/20 px-6 py-3 text-sm font-semibold text-ink transition-all shadow-sm cursor-pointer"
        >
          <Star size={15} className="text-amber-500 fill-amber-500 animate-pulse" />
          Ver más opiniones en Google Maps
          <ExternalLink size={13} className="text-ink/40" />
        </a>
      </motion.div>
    </section>
  );
}
