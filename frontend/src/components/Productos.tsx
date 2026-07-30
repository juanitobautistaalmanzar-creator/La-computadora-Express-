import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { categoriasProductos } from "../data/catalogo";
import { whatsappLink } from "../lib/whatsapp";
import { SectionHeading } from "./Servicios";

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
};

export default function Productos() {
  const { usuario } = useAuth();
  const navigate = useNavigate();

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

  const handleConsultar = (pNombre: string) => {
    if (!usuario) {
      // Exigir inicio de sesión / creación de cuenta
      navigate(`/login?redirect=${encodeURIComponent("/#productos")}`);
      return;
    }
    // Redirigir a WhatsApp si ya está logueado
    const link = whatsappLink(
      `Hola, soy ${usuario.nombre}. Quiero consultar disponibilidad y comprar el producto: ${pNombre}`
    );
    window.open(link, "_blank", "noreferrer");
  };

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
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filtrados.map((p, i) => (
              <motion.div
                key={p._id}
                layout
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.4, delay: (i % 3) * 0.06 }}
                className="flex flex-col overflow-hidden rounded-2xl border border-mist bg-white transition-all hover:shadow-md"
              >
                <div className="relative h-36 overflow-hidden bg-gradient-to-br from-mist to-white flex items-center justify-center">
                  {p.imagen ? (
                    <img
                      src={p.imagen}
                      alt={p.nombre}
                      className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                    />
                  ) : (
                    <div
                      className={`flex h-full w-full items-center justify-center bg-gradient-to-br ${
                        GRADIENTS[p.categoria] ?? "from-mist to-white"
                      }`}
                    >
                      <span className="font-mono text-xs uppercase tracking-widest text-ink/40">
                        {CATEGORY_MAP_TO_UI[p.categoria] ?? p.categoria}
                      </span>
                    </div>
                  )}
                </div>
                <div className="flex flex-col flex-1 p-6">
                  <div className="flex-1">
                    <h3 className="mb-1 line-clamp-1 font-display text-base font-semibold text-ink">
                      {p.nombre}
                    </h3>
                    <p className="mb-4 line-clamp-2 text-sm text-ink/55 min-h-[2.5rem]">
                      {p.descripcion}
                    </p>
                  </div>
                  <div className="flex items-center justify-between border-t border-mist/50 pt-4">
                    <span className="font-mono text-base text-ink">{formatoPrecio(p.precio)}</span>
                    <button
                      onClick={() => handleConsultar(p.nombre)}
                      className="cursor-pointer rounded-full bg-mist px-4 py-2 text-xs font-medium text-ink transition-colors hover:bg-circuit hover:text-paper"
                    >
                      Consultar
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
