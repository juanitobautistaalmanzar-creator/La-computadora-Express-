import { motion } from "motion/react";
import { Smartphone, Monitor, Laptop, Tv, Printer } from "lucide-react";
import { servicios } from "../data/catalogo";
import { whatsappLink } from "../lib/whatsapp";

const ICONS: Record<string, React.ComponentType<{ size?: number; strokeWidth?: number }>> = {
  cel: Smartphone,
  pc: Monitor,
  port: Laptop,
  tv: Tv,
  imp: Printer,
};

export default function Servicios() {
  return (
    <section id="servicios" className="mx-auto max-w-7xl px-6 py-24 md:px-10">
      <SectionHeading
        eyebrow="qué reparamos"
        title="Un técnico para cada equipo"
        description="Diagnóstico sin costo antes de aprobar cualquier reparación."
      />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {servicios.map((s, i) => {
          const Icon = ICONS[s.id];
          return (
            <motion.div
              key={s.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, delay: (i % 3) * 0.08 }}
              className="group relative overflow-hidden rounded-2xl border border-mist bg-white p-7 transition-shadow hover:shadow-[0_20px_45px_-25px_rgba(31,78,121,0.35)]"
            >
              <div className="mb-6 flex h-11 w-11 items-center justify-center rounded-xl bg-mist text-circuit transition-colors group-hover:bg-circuit group-hover:text-paper">
                <Icon size={20} strokeWidth={2} />
              </div>

              <p className="mb-1 font-mono text-[11px] uppercase tracking-wide text-signal">
                {s.categoria}
              </p>
              <h3 className="mb-2 font-display text-lg font-semibold text-ink">{s.nombre}</h3>
              <p className="mb-6 text-sm leading-relaxed text-ink/55">{s.descripcion}</p>

              <div className="flex items-center justify-between border-t border-mist pt-4">
                <div>
                  <p className="font-mono text-base text-ink">{s.desde}</p>
                  <p className="font-mono text-[10px] uppercase text-ink/35">desde · {s.tiempo}</p>
                </div>
                <a
                  href={whatsappLink(`Hola, quiero cotizar: ${s.nombre}`)}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm font-medium text-signal transition-colors hover:text-circuit"
                >
                  Cotizar →
                </a>
              </div>
            </motion.div>
          );
        })}
      </div>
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
