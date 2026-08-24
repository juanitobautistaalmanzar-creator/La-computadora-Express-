import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Home, LogOut, ShoppingBag, Wrench, Clock, Truck, Store } from "lucide-react";
import { motion } from "motion/react";

type ItemCompra = {
  productoId: string;
  nombre: string;
  cantidad: number;
  precio: number;
};

type Compra = {
  _id: string;
  items: ItemCompra[];
  total: number;
  metodoEntrega: "envio" | "local";
  direccion?: string;
  estadoPago?: string;
  createdAt: string;
};

type OrdenServicio = {
  _id: string;
  numeroOrden: string;
  equipo: string;
  categoria: "portatil" | "celular" | "tv" | "impresora" | "otros";
  descripcion: string;
  estado: "en diagnostico" | "en reparacion" | "listo para entrega";
  precioAproximado: number;
  tiempoEstimado: string;
  estadoPago?: string;
  createdAt: string;
};

type ClientDashboardProps = {
  usuario: {
    nombre: string;
    email: string;
  };
  token: string | null;
  handleLogout: () => void;
  API_URL: string;
  formatoPrecio: (valor: number) => string;
};

export default function ClientDashboard({
  usuario,
  token,
  handleLogout,
  API_URL,
  formatoPrecio,
}: ClientDashboardProps) {
  const [seccion, setSeccion] = useState<"compras" | "servicios">("compras");
  const [compras, setCompras] = useState<Compra[]>([]);
  const [servicios, setServicios] = useState<OrdenServicio[]>([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    async function cargarHistorial() {
      try {
        setCargando(true);
        const headers = { Authorization: `Bearer ${token}` };
        
        const [resCompras, resServicios] = await Promise.all([
          fetch(`${API_URL}/api/historial/compras`, { headers }),
          fetch(`${API_URL}/api/historial/servicios`, { headers }),
        ]);

        const dataC = await resCompras.json();
        const dataS = await resServicios.json();

        if (dataC.exito) setCompras(dataC.compras);
        if (dataS.exito) setServicios(dataS.servicios);
      } catch (err) {
        console.error("Error al cargar historial del cliente:", err);
      } finally {
        setCargando(false);
      }
    }

    if (token) {
      cargarHistorial();
    }
  }, [token, API_URL]);

  const descargarPDF = async (tipo: "compras" | "servicios", id: string, extraInfo?: string) => {
    try {
      const res = await fetch(`${API_URL}/api/historial/${tipo}/${id}/pdf`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) {
        throw new Error("No se pudo generar el PDF.");
      }

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = tipo === "compras"
        ? `factura-FAC-${id.substring(18).toUpperCase()}.pdf`
        : `recibo-ORD-${extraInfo || id}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      alert("Error al descargar el archivo PDF. Inténtalo de nuevo.");
    }
  };

  const formatearFecha = (fechaStr: string) => {
    return new Date(fechaStr).toLocaleDateString("es-CO", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const getStatusStyle = (estado: string) => {
    switch (estado) {
      case "listo para entrega":
        return "bg-emerald-50 text-emerald-800 border-emerald-100";
      case "en reparacion":
        return "bg-signal/10 text-signal border-signal/20";
      default:
        return "bg-spark/15 text-circuit border-spark/20";
    }
  };

  return (
    <div className="circuit-grid relative min-h-screen bg-paper font-sans text-ink overflow-hidden">
      {/* Glow ambiental */}
      <div className="pointer-events-none absolute -top-32 right-[-10%] h-[420px] w-[420px] rounded-full bg-spark/15 blur-[110px] z-0" />
      <div className="pointer-events-none absolute bottom-[-10%] left-[-10%] h-[380px] w-[380px] rounded-full bg-signal/10 blur-[120px] z-0" />

      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-mist bg-white/80 backdrop-blur-md px-4 py-3 sm:px-6 sm:py-4 md:px-10">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2.5 sm:gap-4">
          <div className="flex items-center gap-2 sm:gap-3.5 min-w-0">
            <img
              src="/logo.png"
              alt="La Computadora Express"
              className="h-7 w-auto shrink-0 object-contain sm:h-8 md:h-9"
            />
            <div className="border-l border-mist pl-2.5 sm:pl-3 py-0.5 min-w-0">
              <h1 className="font-display text-xs sm:text-base font-bold text-ink leading-tight truncate">
                Mi Cuenta & Historial
              </h1>
              <p className="text-[10px] sm:text-xs text-ink/50 truncate max-w-[140px] sm:max-w-none">
                {usuario.nombre} · Cliente
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <Link
              to="/"
              className="flex items-center gap-1 sm:gap-1.5 rounded-full border border-mist px-3 py-1.5 sm:px-4 sm:py-2 text-[11px] sm:text-xs font-medium text-ink transition-colors hover:bg-mist"
              title="Volver al inicio"
            >
              <Home size={13} className="shrink-0" />
              <span>Inicio</span>
            </Link>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1 sm:gap-1.5 rounded-full bg-red-50 border border-red-100 px-3 py-1.5 sm:px-4 sm:py-2 text-[11px] sm:text-xs font-medium text-red-600 transition-colors hover:bg-red-100 cursor-pointer"
            >
              <LogOut size={13} className="shrink-0" />
              <span>Salir</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 mx-auto max-w-4xl px-6 py-10">
        {/* Stats */}
        <div className="mb-10 grid grid-cols-2 gap-5">
          <div className="flex items-center gap-4 rounded-2xl border border-mist bg-white p-5 shadow-sm">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-signal/15 text-circuit">
              <ShoppingBag size={18} />
            </span>
            <div>
              <p className="text-xl font-bold font-display leading-tight">{compras.length}</p>
              <p className="text-[10px] text-ink/50 uppercase tracking-wider font-mono">
                Compras realizadas
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4 rounded-2xl border border-mist bg-white p-5 shadow-sm">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-spark/15 text-circuit">
              <Wrench size={18} />
            </span>
            <div>
              <p className="text-xl font-bold font-display leading-tight">{servicios.length}</p>
              <p className="text-[10px] text-ink/50 uppercase tracking-wider font-mono">
                Órdenes de servicio
              </p>
            </div>
          </div>
        </div>

        {/* Section Tabs */}
        <div className="mb-8 flex rounded-xl bg-mist/65 p-1 max-w-xs border border-mist/40 shadow-sm">
          <button
            onClick={() => setSeccion("compras")}
            className={`flex-1 rounded-lg px-4 py-2.5 text-xs font-semibold transition-all cursor-pointer ${
              seccion === "compras" ? "bg-white text-ink shadow-sm" : "text-ink/60 hover:text-ink"
            }`}
          >
            Mis Compras
          </button>
          <button
            onClick={() => setSeccion("servicios")}
            className={`flex-1 rounded-lg px-4 py-2.5 text-xs font-semibold transition-all cursor-pointer ${
              seccion === "servicios" ? "bg-white text-ink shadow-sm" : "text-ink/60 hover:text-ink"
            }`}
          >
            Soporte Técnico
          </button>
        </div>

        {/* Carga */}
        {cargando ? (
          <div className="flex h-60 items-center justify-center rounded-2xl border border-mist bg-white">
            <p className="text-ink/50 animate-pulse text-sm">Cargando tu historial...</p>
          </div>
        ) : seccion === "compras" ? (
          /* LISTA DE COMPRAS */
          <div className="space-y-4">
            {compras.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-mist bg-white py-14 text-center">
                <ShoppingBag size={32} className="text-ink/20 mb-3" />
                <p className="text-sm font-semibold text-ink">Aún no tienes compras registradas</p>
                <p className="text-xs text-ink/50 mt-1">
                  Cuando realices un pedido por el carrito, se registrará aquí.
                </p>
              </div>
            ) : (
              compras.map((c) => (
                <motion.div
                  key={c._id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-2xl border border-mist bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-mist/50 pb-4 mb-4">
                    <div>
                      <p className="font-mono text-[10px] uppercase text-ink/40">Fecha de compra</p>
                      <p className="text-sm font-semibold text-ink">{formatearFecha(c.createdAt)}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider ${
                        c.estadoPago === "pagado"
                          ? "bg-emerald-50 text-emerald-800 border-emerald-100"
                          : "bg-amber-50 text-amber-800 border-amber-100"
                      }`}>
                        <span className={`h-1 w-1 rounded-full ${c.estadoPago === "pagado" ? "bg-emerald-500" : "bg-amber-500"}`} />
                        {c.estadoPago || "pendiente"}
                      </span>
                      <div className="flex items-center gap-2 rounded-xl bg-mist/35 border border-mist/55 px-3 py-1.5 text-xs text-ink/80">
                        {c.metodoEntrega === "envio" ? (
                          <>
                            <Truck size={14} className="text-circuit" />
                            <span>Envío a: <strong>{c.direccion || "Bogotá"}</strong></span>
                          </>
                        ) : (
                          <>
                            <Store size={14} className="text-emerald-600" />
                            <span>Retiro en Local Comercial</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {c.items.map((item, idx) => (
                      <div key={idx} className="flex justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <span className="h-1.5 w-1.5 rounded-full bg-circuit" />
                          <span className="font-medium text-ink">
                            {item.nombre} <span className="text-ink/45 font-mono">x{item.cantidad}</span>
                          </span>
                        </div>
                        <span className="font-mono text-ink/75">
                          {formatoPrecio(item.precio * item.cantidad)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="border-t border-mist/50 pt-4 mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex justify-between items-center w-full sm:w-auto gap-4 font-display text-sm font-bold text-ink">
                      <span>Total pagado</span>
                      <span className="font-mono text-base text-signal">{formatoPrecio(c.total)}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => descargarPDF("compras", c._id)}
                      className="flex items-center justify-center gap-1.5 rounded-xl border border-mist bg-white hover:text-signal hover:border-signal hover:bg-signal/5 px-4 py-2 text-xs font-semibold text-ink transition-colors cursor-pointer w-full sm:w-auto"
                    >
                      📥 Descargar Factura
                    </button>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        ) : (
          /* TICKET DE SOPORTE TÉCNICO VIRTUAL */
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {servicios.length === 0 ? (
              <div className="col-span-2 flex flex-col items-center justify-center rounded-2xl border border-mist bg-white py-14 text-center">
                <Wrench size={32} className="text-ink/20 mb-3" />
                <p className="text-sm font-semibold text-ink">No tienes equipos registrados</p>
                <p className="text-xs text-ink/50 mt-1">
                  Cuando dejes un computador o celular en reparación, aparecerá aquí.
                </p>
              </div>
            ) : (
              servicios.map((s) => (
                <motion.div
                  key={s._id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="relative overflow-hidden rounded-2xl border border-mist bg-white shadow-sm hover:shadow-md transition-shadow"
                >
                  {/* Perforación de cabecera */}
                  <div className="flex items-center justify-between border-b border-dashed border-mist px-5 py-3 bg-mist/10">
                    <span className="font-mono text-[10px] uppercase tracking-widest text-ink/40">
                      Ticket Técnico
                    </span>
                    <span className={`h-2 w-2 rounded-full bg-spark animate-pulse`} />
                  </div>

                  <div className="space-y-4 p-5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono text-ink/40">N.º Orden</span>
                      <span className="font-mono font-semibold text-ink text-sm">ORD-{s.numeroOrden}</span>
                    </div>

                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono text-ink/40">Equipo</span>
                      <span className="font-semibold text-ink">{s.equipo}</span>
                    </div>

                    <div className="flex flex-col border-t border-mist/35 pt-3">
                      <span className="font-mono text-[10px] text-ink/40 mb-1">Falla / Descripción</span>
                      <p className="text-xs text-ink/75 leading-relaxed bg-paper/40 p-2.5 rounded-lg border border-mist/30">
                        {s.descripcion}
                      </p>
                    </div>

                    <div className="flex items-center justify-between border-t border-mist/35 pt-3 text-xs">
                      <span className="font-mono text-ink/40">Estado actual</span>
                      <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider ${getStatusStyle(s.estado)}`}>
                        <span className={`h-1 w-1 rounded-full ${s.estado === "listo para entrega" ? "bg-emerald-500" : "bg-signal"}`} />
                        {s.estado}
                      </span>
                    </div>

                    <div className="flex items-center justify-between border-t border-mist/35 pt-3 text-xs">
                      <span className="font-mono text-ink/40">Estado de pago</span>
                      <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider ${
                        s.estadoPago === "pagado"
                          ? "bg-emerald-50 text-emerald-700 border-emerald-100"
                          : "bg-amber-50 text-amber-700 border-amber-100"
                      }`}>
                        <span className={`h-1 w-1 rounded-full ${s.estadoPago === "pagado" ? "bg-emerald-500" : "bg-amber-500"}`} />
                        {s.estadoPago || "pendiente"}
                      </span>
                    </div>

                    <div className="flex items-center justify-between border-t border-mist/50 pt-3 text-xs font-mono">
                      <span className="text-ink/40">Entrega Estimada</span>
                      <span className="text-ink font-semibold flex items-center gap-1">
                        <Clock size={12} className="text-circuit" />
                        {s.tiempoEstimado}
                      </span>
                    </div>

                    <div className="flex items-center justify-between border-t border-mist pt-3 text-xs font-mono font-bold text-ink">
                      <span>Costo estimado</span>
                      <span className="text-signal">
                        {s.precioAproximado > 0 ? formatoPrecio(s.precioAproximado) : "Según diagnóstico"}
                      </span>
                    </div>

                    <div className="border-t border-mist/35 pt-3 flex gap-2">
                      <Link
                        to={`/?track=${s.numeroOrden}#top`}
                        className="flex-1 flex items-center justify-center gap-1.5 rounded-xl border border-mist bg-white hover:text-signal hover:border-signal hover:bg-signal/5 py-2 text-xs font-semibold text-ink transition-colors cursor-pointer"
                      >
                        🔍 Rastrear
                      </Link>
                      <button
                        type="button"
                        onClick={() => descargarPDF("servicios", s._id, s.numeroOrden)}
                        className="flex-1 flex items-center justify-center gap-1 rounded-xl border border-mist bg-white hover:text-signal hover:border-signal hover:bg-signal/5 py-2 text-xs font-semibold text-ink transition-colors cursor-pointer"
                      >
                        📥 Recibo PDF
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        )}
      </main>
    </div>
  );
}
