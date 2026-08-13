import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { categoriasProductos } from "../data/catalogo";
import { SectionHeading } from "./Servicios";
import { Sparkles, RotateCcw, ShoppingCart, ChevronLeft, ChevronRight } from "lucide-react";
import { useCart } from "../context/CartContext";
import { useSeo } from "../hooks/useSeo";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3000";

const GRADIENTS: Record<string, string> = {
  celulares: "from-signal/25 to-spark/20",
  computadores: "from-circuit/25 to-signal/15",
  portatiles: "from-spark/25 to-signal/15",
  televisores: "from-circuit/20 to-spark/20",
  parlantes: "from-signal/20 to-circuit/15",
  cables: "from-spark/20 to-mist",
  impresoras: "from-circuit/15 to-mist",
  accesorios: "from-spark/15 to-white",
  cargadores_portatil: "from-circuit/25 to-spark/20",
  cargadores_celular: "from-signal/25 to-mist",
  otros: "from-mist to-white",
};

const CATEGORY_MAP_TO_DB: Record<string, string> = {
  "Todos": "Todos",
  "Celulares": "celulares",
  "Computadores": "computadores",
  "Portátiles": "portatiles",
  "Televisores": "televisores",
  "Parlantes": "parlantes",
  "Cables": "cables",
  "Cargadores Portátil": "cargadores_portatil",
  "Cargadores Celular": "cargadores_celular",
};

const CATEGORY_MAP_TO_UI: Record<string, string> = {
  celulares: "Celulares",
  computadores: "Computadores",
  portatiles: "Portátiles",
  televisores: "Televisores",
  parlantes: "Parlantes",
  cables: "Cables",
  impresoras: "Impresoras",
  accesorios: "Accesorios",
  cargadores_portatil: "Cargadores Portátil",
  cargadores_celular: "Cargadores Celular",
  otros: "Otros",
};

type ProductoDB = {
  _id: string;
  nombre: string;
  descripcion: string;
  precio: number;
  categoria: string;
  disponible: boolean;
  imagen?: string;
  imagenes?: string[];
};

export default function Productos() {
  useSeo({
    title: "Catálogo de Equipos y Accesorios | Computadora Express",
    description: "Explora nuestro catálogo de tecnología. Celulares, computadores, portátiles, televisores y accesorios listos para llevar con garantía en Bogotá.",
    keywords: "celulares bogota, comprar computador, portatil barato, televisor colombia, accesorios pc",
  });

  const [activa, setActiva] = useState<(typeof categoriasProductos)[number]>("Todos");
  const [productos, setProductos] = useState<ProductoDB[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    async function cargarProductos() {
      try {
        setCargando(true);
        setError(false);
        const res = await fetch(`${API_URL}/api/productos`);
        const data = await res.json();
        if (data.exito) {
          setProductos(data.productos);
        } else {
          setError(true);
        }
      } catch (err) {
        console.error("Error al cargar productos:", err);
        setError(true);
      } finally {
        setCargando(false);
      }
    }
    cargarProductos();
  }, []);

  useEffect(() => {
    const handleEnfocar = (e: Event) => {
      const { productoId } = (e as CustomEvent).detail;
      setActiva("Todos");

      setTimeout(() => {
        const el = document.getElementById(`producto-${productoId}`);
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "center" });
          el.classList.add("highlight-card");
          setTimeout(() => {
            el.classList.remove("highlight-card");
          }, 2000);
        }
      }, 200);
    };

    window.addEventListener("enfocar-producto", handleEnfocar);
    return () => window.removeEventListener("enfocar-producto", handleEnfocar);
  }, []);

  useEffect(() => {
    const pendingFocus = sessionStorage.getItem("enfocar_producto_id");
    if (pendingFocus && productos.length > 0) {
      sessionStorage.removeItem("enfocar_producto_id");
      setActiva("Todos");

      setTimeout(() => {
        const el = document.getElementById(`producto-${pendingFocus}`);
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "center" });
          el.classList.add("highlight-card");
          setTimeout(() => {
            el.classList.remove("highlight-card");
          }, 2000);
        }
      }, 350);
    }
  }, [productos]);

  const categoriaDb = CATEGORY_MAP_TO_DB[activa];
  const filtrados =
    categoriaDb === "Todos"
      ? productos
      : productos.filter((p) => p.categoria === categoriaDb);

  const formatoPrecio = (valor: number) => {
    return new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      minimumFractionDigits: 0,
    }).format(valor);
  };

  const itemListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "name": "Catálogo de Computadora Express",
    "description": "Lista de celulares, computadores, portátiles, televisores y accesorios de tecnología disponibles.",
    "numberOfItems": filtrados.length,
    "itemListElement": filtrados.map((p, idx) => ({
      "@type": "ListItem",
      "position": idx + 1,
      "item": {
        "@type": "Product",
        "name": p.nombre,
        "description": p.descripcion,
        "image": p.imagen || "https://computadoraexpress.com/favicon.svg",
        "offers": {
          "@type": "Offer",
          "priceCurrency": "COP",
          "price": p.precio,
          "itemCondition": "https://schema.org/NewCondition",
          "availability": p.disponible ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
        },
      },
    })),
  };

  return (
    <section id="productos" className="circuit-grid px-6 py-24 md:px-10">
      <script type="application/ld+json">
        {JSON.stringify(itemListSchema)}
      </script>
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

        {cargando ? (
          <div className="flex h-40 items-center justify-center">
            <p className="text-ink/60 animate-pulse">Cargando catálogo...</p>
          </div>
        ) : error ? (
          <div className="flex h-40 items-center justify-center rounded-2xl border border-red-100 bg-red-50 p-6 text-red-600">
            <p>No se pudo conectar con el servidor para cargar los productos.</p>
          </div>
        ) : filtrados.length === 0 ? (
          <div className="flex h-40 items-center justify-center">
            <p className="text-ink/60">No hay productos disponibles en esta categoría.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtrados.map((p, i) => (
              <TarjetaProducto
                key={p._id}
                p={p}
                i={i}
                formatoPrecio={formatoPrecio}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function TarjetaProducto({
  p,
  i,
  formatoPrecio,
}: {
  p: ProductoDB;
  i: number;
  formatoPrecio: (val: number) => string;
}) {
  const [isFlipped, setIsFlipped] = useState(false);
  const [idxImagen, setIdxImagen] = useState(0);
  const { agregarProducto } = useCart();
  const { usuario } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isFlipped) {
      setIdxImagen(0);
    }
  }, [isFlipped]);

  const listaImagenes = p.imagenes && p.imagenes.length > 0 ? p.imagenes : (p.imagen ? [p.imagen] : []);

  const sigImagen = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIdxImagen((prev) => (prev + 1) % listaImagenes.length);
  };

  const antImagen = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIdxImagen((prev) => (prev - 1 + listaImagenes.length) % listaImagenes.length);
  };

  const handleAgregar = (e: any) => {
    e.stopPropagation();
    if (!usuario) {
      navigate(`/login?redirect=${encodeURIComponent("/#productos")}`);
      return;
    }
    agregarProducto(p);
  };

  return (
    <motion.div
      id={`producto-${p._id}`}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.4, delay: (i % 3) * 0.06 }}
      className="w-full h-[410px] [perspective:1000px]"
    >
      <motion.div
        className="relative w-full h-full"
        style={{ transformStyle: "preserve-3d" }}
        animate={{ rotateY: isFlipped ? 180 : 0 }}
        transition={{ duration: 0.6, ease: [0.25, 1, 0.5, 1] }}
      >
        {/* CARA FRONTAL */}
        <div
          className="absolute inset-0 w-full h-full flex flex-col overflow-hidden rounded-2xl border border-mist bg-white"
          style={{ backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden" }}
        >
          {/* Card Header (Imagen o Gradiente) */}
          <div className="relative h-44 w-full bg-mist/30 flex items-center justify-center overflow-hidden border-b border-mist/40 p-2">
            {p.imagen ? (
              <img
                src={p.imagen}
                alt={p.nombre}
                className="h-full w-full object-contain transition-transform duration-500 hover:scale-105"
              />
            ) : (
              <div
                className={`flex h-full w-full items-center justify-center rounded-xl bg-gradient-to-br ${
                  GRADIENTS[p.categoria] ?? "from-mist to-white"
                }`}
              >
                <span className="font-mono text-[10px] uppercase tracking-widest text-ink/40">
                  {CATEGORY_MAP_TO_UI[p.categoria] ?? p.categoria}
                </span>
              </div>
            )}
          </div>

          {/* Card Body */}
          <div className="flex flex-col flex-1 p-5 justify-between">
            <div className="flex-1">
              <span className="font-mono text-[9px] uppercase tracking-widest text-signal">
                {CATEGORY_MAP_TO_UI[p.categoria] ?? p.categoria}
              </span>
              <h3 className="mt-0.5 mb-0.5 line-clamp-1 font-display text-base font-semibold text-ink">
                {p.nombre}
              </h3>
              <p className="line-clamp-2 text-xs text-ink/55 min-h-[2rem] mb-2">
                {p.descripcion}
              </p>
            </div>

            <div className="border-t border-mist/50 pt-3 mt-auto">
              <span className="block font-mono text-base font-bold text-ink mb-3">
                {formatoPrecio(p.precio)}
              </span>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsFlipped(true);
                  }}
                  className="flex flex-1 items-center justify-center gap-1 rounded-full border border-mist bg-white py-2.5 text-xs font-semibold text-ink transition-colors hover:bg-mist cursor-pointer"
                >
                  <Sparkles size={13} className="text-signal animate-pulse" />
                  Ver más
                </button>
                <button
                  type="button"
                  onClick={handleAgregar}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-ink py-2.5 text-xs font-semibold text-paper transition-opacity hover:opacity-90 cursor-pointer"
                >
                  <ShoppingCart size={13} />
                  Agregar
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* CARA TRASERA */}
        <div
          className="absolute inset-0 w-full h-full flex flex-col justify-between overflow-hidden rounded-2xl bg-circuit p-6 text-white"
          style={{
            backfaceVisibility: "hidden",
            WebkitBackfaceVisibility: "hidden",
            transform: "rotateY(180deg)",
            WebkitTransform: "rotateY(180deg)",
          }}
        >
          {/* Header de la parte trasera */}
          <div className="flex items-start justify-between">
            <div>
              <span className="font-mono text-[9px] uppercase tracking-widest text-spark">
                {CATEGORY_MAP_TO_UI[p.categoria] ?? p.categoria}
              </span>
              <h3 className="font-display text-base font-bold text-white line-clamp-1 leading-snug">
                {p.nombre}
              </h3>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsFlipped(false);
              }}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors cursor-pointer"
              title="Volver"
            >
              <RotateCcw size={14} />
            </button>
          </div>

          {/* Mercado Libre Style Image Gallery */}
          {listaImagenes.length > 0 && (
            <div className="mt-3">
              {/* Visor de Imagen Grande */}
              <div className="relative h-[220px] w-full overflow-hidden rounded-xl border border-white/10 bg-white/5 flex items-center justify-center p-2 group/gallery">
                <img
                  src={listaImagenes[idxImagen]}
                  alt={`${p.nombre} - Vista grande`}
                  className="h-full w-full object-contain rounded-lg transition-all duration-300"
                />

                {/* Flechas de navegación rápidas */}
                {listaImagenes.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={antImagen}
                      className="absolute left-2 top-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-full bg-black/40 backdrop-blur-sm text-white hover:bg-black/60 transition-colors cursor-pointer select-none"
                      title="Anterior"
                    >
                      <ChevronLeft size={16} />
                    </button>
                    <button
                      type="button"
                      onClick={sigImagen}
                      className="absolute right-2 top-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-full bg-black/40 backdrop-blur-sm text-white hover:bg-black/60 transition-colors cursor-pointer select-none"
                      title="Siguiente"
                    >
                      <ChevronRight size={16} />
                    </button>

                    {/* Burbuja indicadora de imagen activa */}
                    <div className="absolute bottom-2 right-2 bg-black/60 px-2 py-0.5 rounded text-[10px] font-mono tracking-wider text-white">
                      {idxImagen + 1} / {listaImagenes.length}
                    </div>
                  </>
                )}
              </div>
            </div>
          )}

          {/* Footer de la parte trasera */}
          <div className="border-t border-white/10 pt-4 mt-auto">
            <span className="block font-mono text-base font-bold text-spark mb-4">
              {formatoPrecio(p.precio)}
            </span>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsFlipped(false);
                }}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-transparent hover:bg-white/10 text-white transition-colors cursor-pointer"
                title="Volver"
              >
                <RotateCcw size={14} />
              </button>
              <button
                type="button"
                onClick={handleAgregar}
                className="flex-1 flex items-center justify-center gap-1.5 rounded-full bg-white py-2.5 text-xs font-bold text-circuit hover:bg-spark hover:text-ink transition-colors cursor-pointer"
              >
                <ShoppingCart size={13} />
                Agregar
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
