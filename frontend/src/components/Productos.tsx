import { useState } from "react";
import { motion } from "motion/react";
import { categoriasProductos, productos } from "../data/catalogo";
import { whatsappLink } from "../lib/whatsapp";
import { SectionHeading } from "./Servicios";

const GRADIENTS: Record<string, string> = {
  Celulares: "from-signal/25 to-spark/20",
  Computadores: "from-circuit/25 to-signal/15",
  "Portátiles": "from-spark/25 to-signal/15",
  Televisores: "from-circuit/20 to-spark/20",
  Parlantes: "from-signal/20 to-circuit/15",
  Cables: "from-spark/20 to-mist",
};

export default function Productos() {
  const [activa, setActiva] = useState<(typeof categoriasProductos)[number]>("Todos");

  const filtrados =
    activa === "Todos" ? productos : productos.filter((p) => p.categoria === activa);

  return (
    <section id="productos" className="circuit-grid px-6 py-24 md:px-10">
      <div className="mx-auto max-w-7xl">
        <SectionHeading
          eyebrow="catálogo"
          title="Equipos y accesorios listos para llevar"
          description="Consulta disponibilidad y precio final por WhatsApp."
        />

        <div className="mb-10 flex flex-wrap gap-2">
          {categoriasProductos.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiva(cat)}
              className={`rounded-full border px-4 py-2 text-sm transition-colors ${
                activa === cat
                  ? "border-ink bg-ink text-paper"
                  : "border-mist bg-white text-ink/60 hover:text-ink"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtrados.map((p, i) => (
            <motion.div
              key={p.id}
              layout
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.4, delay: (i % 3) * 0.06 }}
              className="overflow-hidden rounded-2xl border border-mist bg-white"
            >
              <div
                className={`flex h-36 items-center justify-center bg-gradient-to-br ${
                  GRADIENTS[p.categoria] ?? "from-mist to-white"
                }`}
              >
                <span className="font-mono text-xs uppercase tracking-widest text-ink/40">
                  {p.categoria}
                </span>
              </div>
              <div className="p-6">
                <h3 className="mb-1 font-display text-base font-semibold text-ink">{p.nombre}</h3>
                <p className="mb-4 text-sm text-ink/55">{p.detalle}</p>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-base text-ink">{p.precio}</span>
                  <a
                    href={whatsappLink(`Hola, quiero consultar por: ${p.nombre}`)}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-full bg-mist px-4 py-2 text-xs font-medium text-ink transition-colors hover:bg-circuit hover:text-paper"
                  >
                    Consultar
                  </a>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
