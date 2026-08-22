import { Link } from "react-router-dom";

const LINKS = [
  { href: "#servicios", label: "Servicios" },
  { href: "#productos", label: "Productos" },
  { href: "#nosotros", label: "Nosotros" },
  { href: "#testimonios", label: "Testimonios" },
  { href: "#contacto", label: "Contacto" },
];

export default function Footer() {
  return (
    <footer className="border-t border-mist bg-white">
      <div className="mx-auto max-w-7xl px-6 py-14 md:px-10">
        <div className="flex flex-col gap-10 md:flex-row md:items-start md:justify-between">
          <div className="max-w-xs">
            <a href="#top" className="flex items-center">
              <img
                src="/logo.png"
                alt="La Computadora Express"
                className="h-10 w-auto object-contain transition-transform hover:scale-102"
              />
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
                <li>
                  <Link to="/politica-datos" className="text-sm text-signal hover:underline font-medium">
                    Política de Datos (Ley 1581)
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <p className="mb-3 font-mono text-xs uppercase tracking-wide text-ink/40">
                contacto
              </p>
              <ul className="space-y-2 text-sm text-ink/60">
                <li>
                  <a href="https://wa.me/573132506003" className="hover:text-signal transition-colors">
                    +57 313 250 6003
                  </a>
                </li>
                <li>
                  <a href="mailto:jjimmyroncancio@gmail.com" className="hover:text-signal transition-colors">
                    jjimmyroncancio@gmail.com
                  </a>
                </li>
                <li>
                  <a href="https://share.google/1Dj3rZ0AKiBbTEU0W" target="_blank" rel="noopener noreferrer" className="hover:text-signal transition-colors">
                    Cr 77a No.66-39 Villa Luz, Bogotá, Colombia
                  </a>
                </li>
                <li className="pt-1 text-xs text-ink/50 font-mono">
                  🕒 Horario: Lun - Sáb: 9:00 AM - 8:00 PM
                </li>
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
