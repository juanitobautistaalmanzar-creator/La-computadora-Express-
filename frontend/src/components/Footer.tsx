import { Zap } from "lucide-react";

const LINKS = [
  { href: "#servicios", label: "Servicios" },
  { href: "#productos", label: "Productos" },
  { href: "#nosotros", label: "Nosotros" },
  { href: "#contacto", label: "Contacto" },
];

export default function Footer() {
  return (
    <footer className="border-t border-mist bg-white">
      <div className="mx-auto max-w-7xl px-6 py-14 md:px-10">
        <div className="flex flex-col gap-10 md:flex-row md:items-start md:justify-between">
          <div className="max-w-xs">
            <a href="#top" className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-circuit text-paper">
                <Zap size={16} strokeWidth={2.5} />
              </span>
              <span className="font-display text-lg font-semibold text-ink">
                computadora<span className="text-signal">express</span>
              </span>
            </a>
            <p className="mt-4 text-sm text-ink/50">
              Servicio técnico y venta de tecnología en Bogotá. Diagnóstico
              honesto, reparación rápida.
            </p>
          </div>

          <div className="flex flex-wrap gap-x-12 gap-y-8">
            <div>
              <p className="mb-3 font-mono text-xs uppercase tracking-wide text-ink/40">
                navegación
              </p>
              <ul className="space-y-2">
                {LINKS.map((l) => (
                  <li key={l.href}>
                    <a href={l.href} className="text-sm text-ink/60 hover:text-ink">
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="mb-3 font-mono text-xs uppercase tracking-wide text-ink/40">
                contacto
              </p>
              <ul className="space-y-2 text-sm text-ink/60">
                <li>+57 300 000 0000</li>
                <li>contacto@computadoraexpress.com</li>
                <li>Bogotá, Colombia</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-mist pt-6 text-xs text-ink/35 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Computadora Express. Todos los derechos reservados.</p>
          <p className="font-mono">hecho con cuidado en Bogotá</p>
        </div>
      </div>
    </footer>
  );
}
