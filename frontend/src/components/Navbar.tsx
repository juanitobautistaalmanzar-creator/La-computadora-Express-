import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Menu, X, Zap, ShoppingCart } from "lucide-react";
import { whatsappLink } from "../lib/whatsapp";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { Link } from "react-router-dom";

const LINKS = [
  { href: "#servicios", label: "Servicios" },
  { href: "#productos", label: "Productos" },
  { href: "#nosotros", label: "Nosotros" },
  { href: "#contacto", label: "Contacto" },
];

export default function Navbar() {
  const { usuario, cerrarSesion } = useAuth();
  const { totalItems, setIsCartOpen } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 z-50 w-full transition-all duration-300 ${
        scrolled
          ? "bg-paper/80 backdrop-blur-md shadow-[0_1px_0_0_var(--color-mist)]"
          : "bg-gradient-to-b from-paper/70 to-transparent backdrop-blur-[2px]"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 md:px-10">
        {/* Logo */}
        <a href="#top" className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-circuit text-paper">
            <Zap size={16} strokeWidth={2.5} />
          </span>
          <span className="font-display text-lg font-semibold tracking-tight text-ink">
            computadora<span className="text-signal">express</span>
          </span>
        </a>

        {/* Desktop links */}
        <nav className="hidden items-center gap-9 md:flex">
          {LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="text-sm text-ink/70 transition-colors hover:text-ink"
            >
              {l.label}
            </a>
          ))}
        </nav>

        {/* Desktop Right side (Auth & Cart) */}
        <div className="hidden items-center gap-4 md:flex">
          {/* Botón de Carrito (Desktop) */}
          {usuario && (
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative flex h-10 w-10 items-center justify-center rounded-full border border-mist bg-white text-ink transition-colors hover:bg-mist/35 cursor-pointer mr-1"
              aria-label="Abrir carrito"
            >
              <ShoppingCart size={16} />
              {totalItems > 0 && (
                <span className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-signal text-[10px] font-bold text-paper">
                  {totalItems}
                </span>
              )}
            </button>
          )}

          {usuario ? (
            <div className="flex items-center gap-3">
              <span className="text-xs text-ink/60 font-medium">
                Hola, <span className="font-semibold text-ink">{usuario.nombre}</span>
              </span>
              {usuario.rol === "admin" && (
                <Link
                  to="/admin/dashboard"
                  className="rounded-full border border-mist bg-white px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:bg-mist"
                >
                  Panel
                </Link>
              )}
              <button
                onClick={cerrarSesion}
                className="rounded-full bg-mist/50 px-3 py-1.5 text-xs font-semibold text-red-600 transition-colors hover:bg-red-50"
              >
                Cerrar sesión
              </button>
            </div>
          ) : (
            <>
              <Link
                to="/login"
                className="text-xs font-semibold text-ink/80 hover:text-ink transition-colors"
              >
                Iniciar sesión
              </Link>
              <a
                href={whatsappLink("Hola, quiero más información")}
                target="_blank"
                rel="noreferrer"
                className="rounded-full bg-circuit px-5 py-2.5 text-sm font-medium text-paper transition-colors hover:bg-signal"
              >
                Escríbenos →
              </a>
            </>
          )}
        </div>

        {/* Mobile Cart & Menu Toggle */}
        <div className="flex items-center gap-2 md:hidden">
          {/* Botón de Carrito (Mobile) */}
          {usuario && (
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative flex h-10 w-10 items-center justify-center rounded-full border border-mist bg-white text-ink cursor-pointer"
              aria-label="Abrir carrito"
            >
              <ShoppingCart size={16} />
              {totalItems > 0 && (
                <span className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-signal text-[10px] font-bold text-paper">
                  {totalItems}
                </span>
              )}
            </button>
          )}

          <button
            aria-label={open ? "Cerrar menú" : "Abrir menú"}
            onClick={() => setOpen((v) => !v)}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-mist"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={open ? "close" : "open"}
                initial={{ rotate: -90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={{ rotate: 90, opacity: 0 }}
                transition={{ duration: 0.18 }}
              >
                {open ? <X size={18} /> : <Menu size={18} />}
              </motion.span>
            </AnimatePresence>
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="overflow-hidden border-t border-mist bg-paper md:hidden"
          >
            <div className="flex flex-col gap-1 px-6 py-4">
              {LINKS.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-2 py-3 text-base text-ink/80 hover:bg-mist/60"
                >
                  {l.label}
                </a>
              ))}

              <div className="border-t border-mist/60 my-2 pt-3 flex flex-col gap-2">
                {usuario ? (
                  <>
                    <div className="px-2 py-1 text-sm text-ink/60">
                      Usuario: <span className="font-bold text-ink">{usuario.nombre}</span> ({usuario.rol === "admin" ? "Admin" : "Cliente"})
                    </div>
                    {usuario.rol === "admin" && (
                      <Link
                        to="/admin/dashboard"
                        onClick={() => setOpen(false)}
                        className="rounded-lg px-2 py-3 text-base text-signal font-semibold hover:bg-mist/60"
                      >
                        Ir al Panel de Administración
                      </Link>
                    )}
                    <button
                      onClick={() => {
                        cerrarSesion();
                        setOpen(false);
                      }}
                      className="w-full text-left rounded-lg px-2 py-3 text-base text-red-600 font-semibold hover:bg-red-50"
                    >
                      Cerrar sesión
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      to="/login"
                      onClick={() => setOpen(false)}
                      className="rounded-lg px-2 py-3 text-base text-ink/80 font-semibold hover:bg-mist/60"
                    >
                      Iniciar sesión
                    </Link>
                    <Link
                      to="/registro"
                      onClick={() => setOpen(false)}
                      className="rounded-lg px-2 py-3 text-base text-signal font-semibold hover:bg-mist/60"
                    >
                      Crear cuenta
                    </Link>
                    <a
                      href={whatsappLink("Hola, quiero más información")}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-2 rounded-full bg-circuit px-5 py-3 text-center text-sm font-medium text-paper"
                    >
                      Escríbenos por WhatsApp
                    </a>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
