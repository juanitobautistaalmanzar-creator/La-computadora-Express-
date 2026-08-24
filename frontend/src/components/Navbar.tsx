import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Menu, X, ShoppingCart, Search, Loader2, Wrench, Command } from "lucide-react";
import { whatsappLink } from "../lib/whatsapp";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { Link, useNavigate } from "react-router-dom";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3000";

type ProductItem = {
  _id: string;
  nombre: string;
  descripcion: string;
  precio: number;
  categoria: string;
  disponible: boolean;
  imagen?: string;
};

type ServiceItem = {
  _id: string;
  nombre: string;
  descripcion: string;
  categoria: string;
};

const LINKS = [
  { href: "#servicios", label: "Servicios" },
  { href: "#productos", label: "Productos" },
  { href: "#nosotros", label: "Nosotros" },
  { href: "#contacto", label: "Contacto" },
];

export default function Navbar() {
  const { usuario, cerrarSesion } = useAuth();
  const { totalItems, setIsCartOpen, agregarProducto } = useCart();
  const navigate = useNavigate();

  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  // Estados del Buscador Spotlight
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [allProducts, setAllProducts] = useState<ProductItem[]>([]);
  const [allServices, setAllServices] = useState<ServiceItem[]>([]);
  const [loading, setLoading] = useState(false);

  // Navegación suave responsiva (Móvil y Escritorio)
  const handleNavClick = (href: string, e: React.MouseEvent) => {
    e.preventDefault();
    setOpen(false); // Cerrar el menú móvil inmediatamente

    const sectionId = href.replace("#", "");

    // Si no estamos en la página principal, navegar primero a la raíz
    if (window.location.pathname !== "/") {
      navigate(`/${href}`);
      setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: "smooth" });
        }
      }, 300);
      return;
    }

    // Si ya estamos en la página principal, esperar 120ms a que la animación de cierre inicie y hacer scroll suave
    setTimeout(() => {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
      } else {
        window.location.hash = href;
      }
    }, 120);
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Atajos de teclado (Ctrl + K y Escape)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
      if (e.key === "Escape") {
        setSearchOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Cargar productos y servicios de forma perezosa al abrir el buscador
  useEffect(() => {
    if (searchOpen) {
      const cargarDatosDeBusqueda = async () => {
        try {
          setLoading(true);
          const [resProd, resServ] = await Promise.all([
            fetch(`${API_URL}/api/productos`),
            fetch(`${API_URL}/api/servicios`),
          ]);
          const dataProd = await resProd.json();
          const dataServ = await resServ.json();

          if (dataProd.exito) setAllProducts(dataProd.productos);
          if (dataServ.exito) setAllServices(dataServ.servicios);
        } catch (err) {
          console.error("Error al cargar datos de búsqueda:", err);
        } finally {
          setLoading(false);
        }
      };
      cargarDatosDeBusqueda();
    }
  }, [searchOpen]);

  // Limpiar campo de búsqueda al cerrar
  useEffect(() => {
    if (!searchOpen) {
      setSearchQuery("");
    }
  }, [searchOpen]);

  // Filtrado reactivo en cliente
  const queryL = searchQuery.toLowerCase().trim();
  const productosFiltrados = queryL
    ? allProducts.filter(
        (p) =>
          p.nombre.toLowerCase().includes(queryL) ||
          p.descripcion.toLowerCase().includes(queryL)
      )
    : [];

  const serviciosFiltrados = queryL
    ? allServices.filter(
        (s) =>
          s.nombre.toLowerCase().includes(queryL) ||
          s.descripcion.toLowerCase().includes(queryL)
      )
    : [];

  const formatoPrecio = (valor: number) => {
    return new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      minimumFractionDigits: 0,
    }).format(valor);
  };

  const handleAgregarProducto = (p: ProductItem, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!usuario) {
      window.location.href = `/login?redirect=${encodeURIComponent("/#productos")}`;
      return;
    }
    agregarProducto({
      _id: p._id,
      nombre: p.nombre,
      descripcion: p.descripcion,
      precio: p.precio,
      categoria: p.categoria,
      imagen: p.imagen || "",
    });
  };

  return (
    <header
      className={`fixed top-0 left-0 z-50 w-full transition-all duration-300 ${
        scrolled
          ? "bg-paper/80 backdrop-blur-md shadow-[0_1px_0_0_var(--color-mist)]"
          : "bg-gradient-to-b from-paper/70 to-transparent backdrop-blur-[2px]"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3.5 md:px-10">
        {/* Logo */}
        <a href="#top" className="flex items-center">
          <img
            src="/logo.png"
            alt="La Computadora Express"
            className="h-9 w-auto md:h-10 object-contain transition-transform hover:scale-102"
          />
        </a>

        {/* Desktop links */}
        <nav className="hidden items-center gap-9 md:flex">
          {LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              onClick={(e) => handleNavClick(l.href, e)}
              className="text-sm text-ink/70 transition-colors hover:text-ink cursor-pointer"
            >
              {l.label}
            </a>
          ))}
        </nav>

        {/* Desktop Right side (Auth & Cart) */}
        <div className="hidden items-center gap-4 md:flex">
          {/* Botón de Búsqueda (Desktop) */}
          <button
            onClick={() => setSearchOpen(true)}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-mist bg-white text-ink transition-colors hover:bg-mist/35 cursor-pointer"
            aria-label="Buscar productos y servicios"
          >
            <Search size={16} />
          </button>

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
              <Link
                to="/admin/dashboard"
                className="rounded-full border border-mist bg-white px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:bg-mist"
              >
                {usuario.rol === "admin" ? "Panel" : "Mi Historial"}
              </Link>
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
          {/* Botón de Búsqueda (Mobile) */}
          <button
            onClick={() => setSearchOpen(true)}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-mist bg-white text-ink cursor-pointer"
            aria-label="Buscar productos y servicios"
          >
            <Search size={16} />
          </button>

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
                  onClick={(e) => handleNavClick(l.href, e)}
                  className="rounded-lg px-2 py-3 text-base text-ink/80 hover:bg-mist/60 cursor-pointer transition-colors"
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
                    <Link
                      to="/admin/dashboard"
                      onClick={() => setOpen(false)}
                      className="rounded-lg px-2 py-3 text-base text-signal font-semibold hover:bg-mist/60"
                    >
                      {usuario.rol === "admin" ? "Ir al Panel de Administración" : "Mi Historial y Cuenta"}
                    </Link>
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

      {/* Buscador Spotlight Modal */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[60] flex items-start justify-center bg-black/60 backdrop-blur-sm px-4 pt-[12vh]"
            onClick={() => setSearchOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.95, y: -20, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.95, y: -20, opacity: 0 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-full max-w-2xl overflow-hidden rounded-2xl border border-mist bg-white shadow-2xl flex flex-col max-h-[70vh]"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Buscador Header */}
              <div className="relative border-b border-mist bg-paper/50 flex items-center">
                <Search size={18} className="absolute left-4 text-ink/40" />
                <input
                  type="text"
                  autoFocus
                  placeholder="Buscar computadores, cargadores, soporte técnico..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-transparent border-0 outline-none text-ink py-4.5 pl-12 pr-16 text-sm md:text-base placeholder-ink/40 font-medium focus:ring-0 focus:border-none"
                />
                <div className="absolute right-4 flex items-center gap-1.5 select-none">
                  <span className="font-mono text-[9px] uppercase tracking-wider text-ink/45 border border-mist px-1.5 py-0.5 rounded bg-mist/20">
                    ESC
                  </span>
                </div>
              </div>

              {/* Buscador Body */}
              <div className="flex-1 overflow-y-auto p-4 max-h-[50vh] scrollbar-thin">
                {loading ? (
                  <div className="flex h-32 flex-col items-center justify-center gap-3">
                    <Loader2 size={24} className="animate-spin text-signal" />
                    <p className="text-xs text-ink/50 font-medium">Buscando productos y servicios...</p>
                  </div>
                ) : searchQuery.trim() === "" ? (
                  /* Accesos Rápidos */
                  <div className="py-2">
                    <p className="mb-3 font-mono text-[10px] uppercase tracking-wide text-ink/45">Búsquedas sugeridas</p>
                    <div className="flex flex-wrap gap-2 mb-4">
                      {["Portátiles", "Cargadores Portátil", "Cargadores Celular", "Mantenimiento", "Celulares", "Impresoras"].map((term) => (
                        <button
                          key={term}
                          onClick={() => setSearchQuery(term)}
                          className="rounded-full border border-mist bg-paper px-3.5 py-1.5 text-xs text-ink/75 hover:bg-mist/35 hover:text-ink transition-colors cursor-pointer"
                        >
                          {term}
                        </button>
                      ))}
                    </div>
                    <div className="flex items-center gap-2 rounded-xl bg-mist/10 p-3 text-xs text-ink/65 border border-mist/30">
                      <Command size={14} className="text-signal" />
                      <span>Presiona <span className="font-semibold font-mono">Ctrl + K</span> en cualquier momento para abrir el buscador.</span>
                    </div>
                  </div>
                ) : (productosFiltrados.length === 0 && serviciosFiltrados.length === 0) ? (
                  /* Sin resultados */
                  <div className="flex h-32 flex-col items-center justify-center text-center p-4">
                    <p className="text-sm font-semibold text-ink/80">No se encontraron resultados</p>
                    <p className="mt-1 text-xs text-ink/50">No hay coincidencias para tu búsqueda "{searchQuery}"</p>
                  </div>
                ) : (
                  /* Resultados */
                  <div className="space-y-6">
                    {/* Productos */}
                    {productosFiltrados.length > 0 && (
                      <div>
                        <div className="flex items-center justify-between mb-3 border-b border-mist/30 pb-1">
                          <span className="font-mono text-[10px] uppercase tracking-wider text-ink/45 font-bold">
                            Productos ({productosFiltrados.length})
                          </span>
                        </div>
                        <div className="space-y-2">
                          {productosFiltrados.map((p) => (
                            <div
                              key={p._id}
                              className="group flex items-center justify-between gap-3 rounded-xl border border-transparent p-2 hover:border-mist hover:bg-paper/40 transition-all cursor-pointer"
                              onClick={() => {
                                setSearchOpen(false);
                                sessionStorage.setItem("enfocar_producto_id", p._id);
                                navigate("/#productos");
                                const event = new CustomEvent("enfocar-producto", {
                                  detail: { productoId: p._id },
                                });
                                window.dispatchEvent(event);
                              }}
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-mist/20 border border-mist/40 p-1 flex items-center justify-center">
                                  {p.imagen ? (
                                    <img src={p.imagen} alt={p.nombre} className="h-full w-full object-contain" />
                                  ) : (
                                    <Wrench size={14} className="text-ink/40" />
                                  )}
                                </div>
                                <div className="min-w-0">
                                  <h4 className="text-xs font-semibold text-ink line-clamp-1 group-hover:text-signal transition-colors">{p.nombre}</h4>
                                  <p className="text-[10px] text-ink/55 line-clamp-1 mt-0.5">{p.descripcion}</p>
                                </div>
                              </div>
                              <div className="flex items-center gap-3 shrink-0">
                                <span className="font-mono text-xs font-bold text-ink">
                                  {formatoPrecio(p.precio)}
                                </span>
                                <button
                                  type="button"
                                  onClick={(e) => handleAgregarProducto(p, e)}
                                  className="rounded-full bg-ink px-2.5 py-1 text-[10px] font-bold text-paper transition-opacity hover:opacity-90 cursor-pointer"
                                >
                                  Agregar
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Servicios */}
                    {serviciosFiltrados.length > 0 && (
                      <div>
                        <div className="flex items-center justify-between mb-3 border-b border-mist/30 pb-1">
                          <span className="font-mono text-[10px] uppercase tracking-wider text-ink/45 font-bold">
                            Servicios Técnicos ({serviciosFiltrados.length})
                          </span>
                        </div>
                        <div className="space-y-2">
                          {serviciosFiltrados.map((s) => (
                            <div
                              key={s._id}
                              className="group flex items-center justify-between gap-3 rounded-xl border border-transparent p-2 hover:border-mist hover:bg-paper/40 transition-all cursor-pointer"
                              onClick={() => {
                                setSearchOpen(false);
                                sessionStorage.setItem("enfocar_servicio_id", s._id);
                                navigate("/#servicios");
                                const event = new CustomEvent("enfocar-servicio", {
                                  detail: { servicioId: s._id },
                                });
                                window.dispatchEvent(event);
                              }}
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-mist/20 border border-mist/40 flex items-center justify-center">
                                  <Wrench size={16} className="text-signal" />
                                </div>
                                <div className="min-w-0">
                                  <h4 className="text-xs font-semibold text-ink line-clamp-1 group-hover:text-signal transition-colors">{s.nombre}</h4>
                                  <p className="text-[10px] text-ink/55 line-clamp-1 mt-0.5">{s.descripcion}</p>
                                </div>
                              </div>
                              <div className="flex items-center gap-3 shrink-0">
                                <a
                                  href={whatsappLink(`Hola, quiero cotizar el servicio técnico: ${s.nombre}`)}
                                  target="_blank"
                                  rel="noreferrer"
                                  onClick={(e) => e.stopPropagation()}
                                  className="rounded-full border border-mist bg-white px-2.5 py-1 text-[10px] font-semibold text-ink transition-colors hover:bg-mist/35 cursor-pointer"
                                >
                                  Cotizar WhatsApp
                                </a>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Buscador Footer */}
              <div className="border-t border-mist bg-paper/30 px-4 py-2 flex items-center justify-between text-[10px] text-ink/40 font-mono">
                <span>Resultados de La Computadora Express</span>
                <span>Bogotá D.C.</span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
