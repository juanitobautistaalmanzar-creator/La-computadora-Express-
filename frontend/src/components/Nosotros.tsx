import { motion } from "motion/react";

const STATS = [
  { value: "8", label: "años en el barrio" },
  { value: "+500", label: "equipos reparados" },
  { value: "3 meses", label: "garantía escrita" },
];

export default function Nosotros() {
  return (
    <section id="nosotros" className="mx-auto max-w-7xl px-6 py-24 md:px-10">
      <div className="grid grid-cols-1 gap-16 md:grid-cols-2 md:items-center">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.6 }}
        >
          <p className="mb-3 font-mono text-xs uppercase tracking-widest text-signal">
            quiénes somos
          </p>
          <h2 className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            Un taller de barrio, con criterios de laboratorio
          </h2>
          <p className="mt-5 text-ink/60 leading-relaxed">
            Computadora Express nació reparando celulares en un mostrador
            pequeño. Hoy diagnosticamos, reparamos y vendemos tecnología para
            el hogar y la oficina, siempre explicando en palabras simples qué
            le pasa a tu equipo antes de tocarlo.
          </p>
          <p className="mt-4 text-ink/60 leading-relaxed">
            No vendemos reparaciones que no necesitas. Si el diagnóstico dice
            que no vale la pena arreglarlo, te lo decimos de frente.
          </p>

          <div className="mt-10 grid grid-cols-3 gap-6 border-t border-mist pt-8">
            {STATS.map((s) => (
              <div key={s.label}>
                <p className="font-mono text-xl font-medium text-ink">{s.value}</p>
                <p className="mt-1 text-xs text-ink/40">{s.label}</p>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="relative"
        >
          <div className="circuit-grid rounded-2xl border border-mist bg-white p-8">
            <p className="font-mono text-xs uppercase tracking-widest text-signal">
              nuestros valores
            </p>
            <ul className="mt-6 space-y-5">
              {[
                ["Transparencia", "Diagnóstico y precio antes de reparar, sin sorpresas."],
                ["Rapidez", "La mayoría de equipos salen en 24–48 horas."],
                ["Respaldo", "Toda reparación sale con garantía por escrito."],
              ].map(([titulo, texto]) => (
                <li key={titulo} className="flex gap-4">
                  <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-spark" />
                  <div>
                    <p className="font-medium text-ink">{titulo}</p>
                    <p className="text-sm text-ink/55">{texto}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
