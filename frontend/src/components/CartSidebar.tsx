import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { X, Trash2, Plus, Minus, ShoppingCart, Send, MapPin, Truck, Store, Clock } from "lucide-react";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { whatsappLink } from "../lib/whatsapp";
import { estaEnHorarioAtencion } from "../lib/horario";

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

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3000";

export default function CartSidebar() {
  const {
    carrito,
    isCartOpen,
    setIsCartOpen,
    eliminarProducto,
    actualizarCantidad,
    vaciarCarrito,
    totalItems,
    totalPrecio,
  } = useCart();
  
  const { usuario, token } = useAuth();
  const navigate = useNavigate();

  const [metodoEntrega, setMetodoEntrega] = useState<"envio" | "local">("envio");
  const [direccion, setDireccion] = useState<string>("");

  // Bloquear el scroll del body cuando el carrito está abierto
  useEffect(() => {
    if (isCartOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isCartOpen]);

  const formatoPrecio = (valor: number) => {
    return new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      minimumFractionDigits: 0,
    }).format(valor);
  };

  const handleVerCatalogo = () => {
    setIsCartOpen(false);

    if (window.location.pathname !== "/") {
      navigate("/#productos");
      setTimeout(() => {
        const el = document.getElementById("productos");
        if (el) {
          el.scrollIntoView({ behavior: "smooth" });
        }
      }, 300);
      return;
    }

    setTimeout(() => {
      const el = document.getElementById("productos");
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
      } else {
        window.location.hash = "#productos";
      }
    }, 150);
  };

  const handleCompra = () => {
    if (!usuario) {
      setIsCartOpen(false);
      // Redirigir a login y regresar a la vista actual
      navigate(`/login?redirect=${encodeURIComponent(window.location.hash || "/#productos")}`);
      return;
    }

    if (metodoEntrega === "envio" && !direccion.trim()) {
      return;
    }

    // Registrar la compra en la base de datos (segundo plano para evitar bloquear window.open)
    const registrarCompra = async () => {
      try {
        const payload = {
          items: carrito.map((item) => ({
            productoId: item._id,
            nombre: item.nombre,
            cantidad: item.cantidad,
            precio: item.precio,
          })),
          total: totalPrecio,
          metodoEntrega,
          direccion: metodoEntrega === "envio" ? direccion.trim() : "",
        };

        const res = await fetch(`${API_URL}/api/historial/compras`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        });

        if (!res.ok) {
          console.warn("Error al registrar compra en el servidor");
        }
      } catch (err) {
        console.error("Error de red al guardar compra:", err);
      }
    };

    registrarCompra();

    // Detalle de ubicación para el mensaje de WhatsApp
    let ubicacionTexto = "";
    if (metodoEntrega === "envio") {
      ubicacionTexto = `🏠 *Método de entrega:* Envío a Domicilio (Bogotá D.C.)\n📍 *Dirección de envío:* ${direccion.trim()}\n`;
    } else {
      ubicacionTexto = `🏢 *Método de entrega:* Recoger en Local (Cr 77a No.66-39 Villa Luz, Bogotá D.C.)\n`;
    }

    // Generar mensaje estructurado de WhatsApp
    let mensaje = `Hola, soy ${usuario.nombre}. Me interesa comprar los siguientes productos de mi carrito:\n\n`;
    
    carrito.forEach((item) => {
      mensaje += `• *${item.nombre}* (${CATEGORY_MAP_TO_UI[item.categoria] ?? item.categoria})\n`;
      mensaje += `  Cantidad: ${item.cantidad} x ${formatoPrecio(item.precio)}\n`;
      mensaje += `  Subtotal: ${formatoPrecio(item.precio * item.cantidad)}\n\n`;
    });

    mensaje += `*Total del Pedido:* ${formatoPrecio(totalPrecio)}\n`;
    mensaje += ubicacionTexto + `\n`;
    mensaje += `¿Están disponibles para coordinar el pago y la entrega?`;

    const link = whatsappLink(mensaje);
    window.open(link, "_blank", "noreferrer");

    // Vaciar el carrito tras iniciar la compra
    vaciarCarrito();
    setIsCartOpen(false);
  };

  return (
    <AnimatePresence>
      {isCartOpen && (
        <>
          {/* Backdrop / Fondo oscurecido */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsCartOpen(false)}
            className="fixed inset-0 z-50 bg-ink/40 backdrop-blur-[2px]"
          />

          {/* Panel Lateral del Carrito */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col bg-white shadow-2xl border-l border-mist"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-mist/60 px-6 py-5">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-circuit text-paper">
                  <ShoppingCart size={15} />
                </span>
                <h2 className="font-display text-lg font-bold text-ink">Mi Carrito</h2>
                {totalItems > 0 && (
                  <span className="rounded-full bg-signal/15 px-2.5 py-0.5 font-mono text-xs font-semibold text-signal">
                    {totalItems} {totalItems === 1 ? "ítem" : "ítems"}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => setIsCartOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-mist hover:bg-mist/35 text-ink transition-colors cursor-pointer"
                aria-label="Cerrar carrito"
              >
                <X size={16} />
              </button>
            </div>

            {/* Lista de productos */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {carrito.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-mist/40 text-ink/40">
                    <ShoppingCart size={24} />
                  </div>
                  <h3 className="font-display text-base font-semibold text-ink">Tu carrito está vacío</h3>
                  <p className="mt-1 text-xs text-ink/50 max-w-[240px]">
                    Explora nuestro catálogo y agrega los productos que desees llevar.
                  </p>
                  <button
                    type="button"
                    onClick={handleVerCatalogo}
                    className="mt-5 rounded-full bg-ink px-6 py-2.5 text-xs font-semibold text-paper transition-opacity hover:opacity-90 cursor-pointer shadow-sm"
                  >
                    Ver catálogo →
                  </button>
                </div>
              ) : (
                carrito.map((item) => (
                  <div
                    key={item._id}
                    className="flex gap-4 rounded-xl border border-mist/50 p-3 bg-white"
                  >
                    {/* Imagen o Gradiente */}
                    <div className="relative h-16 w-16 shrink-0 bg-mist/20 flex items-center justify-center overflow-hidden rounded-lg border border-mist/40">
                      {item.imagen ? (
                        <img
                          src={item.imagen}
                          alt={item.nombre}
                          className="h-full w-full object-contain"
                        />
                      ) : (
                        <div
                          className={`flex h-full w-full items-center justify-center bg-gradient-to-br ${
                            GRADIENTS[item.categoria] ?? "from-mist to-white"
                          }`}
                        >
                          <span className="font-mono text-[8px] uppercase tracking-widest text-ink/30">
                            {CATEGORY_MAP_TO_UI[item.categoria]?.substring(0, 3) ?? "PROD"}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Detalles */}
                    <div className="flex flex-1 flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-1">
                          <h4 className="font-display text-sm font-semibold text-ink line-clamp-1 leading-snug">
                            {item.nombre}
                          </h4>
                          <button
                            type="button"
                            onClick={() => eliminarProducto(item._id)}
                            className="text-ink/30 hover:text-red-500 transition-colors p-0.5 cursor-pointer"
                            title="Eliminar producto"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                        <span className="font-mono text-[9px] uppercase tracking-widest text-signal">
                          {CATEGORY_MAP_TO_UI[item.categoria] ?? item.categoria}
                        </span>
                      </div>

                      <div className="flex items-center justify-between mt-2">
                        {/* Selector de cantidad */}
                        <div className="flex items-center rounded-full border border-mist/80 bg-paper p-0.5">
                          <button
                            type="button"
                            onClick={() => actualizarCantidad(item._id, item.cantidad - 1)}
                            disabled={item.cantidad <= 1}
                            className="flex h-5 w-5 items-center justify-center rounded-full text-ink/60 hover:bg-mist hover:text-ink disabled:opacity-30 disabled:hover:bg-transparent cursor-pointer"
                            aria-label="Disminuir cantidad"
                          >
                            <Minus size={10} />
                          </button>
                          <span className="w-6 font-mono text-center text-xs font-semibold text-ink">
                            {item.cantidad}
                          </span>
                          <button
                            type="button"
                            onClick={() => actualizarCantidad(item._id, item.cantidad + 1)}
                            className="flex h-5 w-5 items-center justify-center rounded-full text-ink/60 hover:bg-mist hover:text-ink cursor-pointer"
                            aria-label="Aumentar cantidad"
                          >
                            <Plus size={10} />
                          </button>
                        </div>
                        {/* Subtotal */}
                        <span className="font-mono text-xs font-bold text-ink">
                          {formatoPrecio(item.precio * item.cantidad)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            {carrito.length > 0 && (
              <div className="border-t border-mist/80 bg-paper p-6 space-y-4">
                {/* Selector de Método de Entrega */}
                <div className="space-y-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-ink/40">Método de entrega</span>
                  <div className="grid grid-cols-2 gap-2 rounded-xl bg-mist/35 p-1 border border-mist/40">
                    <button
                      type="button"
                      onClick={() => setMetodoEntrega("envio")}
                      className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-medium transition-all cursor-pointer ${
                        metodoEntrega === "envio"
                          ? "bg-white text-ink shadow-sm font-semibold"
                          : "text-ink/60 hover:text-ink"
                      }`}
                    >
                      <Truck size={13} className={metodoEntrega === "envio" ? "text-circuit" : ""} />
                      Envío Domicilio
                    </button>
                    <button
                      type="button"
                      onClick={() => setMetodoEntrega("local")}
                      className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-medium transition-all cursor-pointer ${
                        metodoEntrega === "local"
                          ? "bg-white text-ink shadow-sm font-semibold"
                          : "text-ink/60 hover:text-ink"
                      }`}
                    >
                      <Store size={13} className={metodoEntrega === "local" ? "text-circuit" : ""} />
                      Recoger en Local
                    </button>
                  </div>
                </div>

                {/* Contenido dinámico según el método de entrega */}
                {metodoEntrega === "envio" ? (
                  <div className="space-y-1.5">
                    <label htmlFor="direccion-envio" className="text-[11px] font-semibold uppercase tracking-wider text-ink/40">
                      Dirección de Entrega
                    </label>
                    <input
                      id="direccion-envio"
                      type="text"
                      value={direccion}
                      onChange={(e) => setDireccion(e.target.value)}
                      placeholder="Ej: Calle 100 # 15-20, Apto 301"
                      className="w-full rounded-xl border border-mist bg-white px-3 py-2 text-xs text-ink placeholder-ink/30 transition-all focus:border-circuit focus:outline-none focus:ring-1 focus:ring-circuit"
                    />
                    <p className="text-[10px] text-ink/50 leading-normal flex items-start gap-1">
                      <span className="text-circuit">📍</span>
                      <span>Nota: Envíos disponibles únicamente en Bogotá D.C.</span>
                    </p>
                  </div>
                ) : (
                  <div className="flex items-start gap-2.5 rounded-xl border border-emerald-100 bg-emerald-50/70 p-3 text-xs leading-snug text-emerald-900 transition-colors">
                    <MapPin size={15} className="mt-0.5 shrink-0 text-emerald-600" />
                    <div>
                      <p className="font-semibold">🏢 Recogida en Local Comercial</p>
                      <p className="text-[10px] opacity-90 mt-0.5 font-medium">
                        Dirección: Cr 77a No.66-39 Villa Luz, Bogotá D.C.
                      </p>
                      <p className="text-[9px] opacity-80 mt-1">
                        Horario: Lunes a Sábado de 9:00 a.m. a 8:00 p.m.
                      </p>
                    </div>
                  </div>
                )}

                {/* Aviso fuera de horario */}
                {!estaEnHorarioAtencion() && (
                  <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-2.5 text-[11px] text-amber-900 leading-snug">
                    <Clock size={14} className="mt-0.5 shrink-0 text-amber-600" />
                    <span>
                      <strong>Aviso de Horario:</strong> Estamos fuera de atención presencial (Lunes a Sábado 9:00 AM - 8:00 PM). Tu compra quedará registrada y se procesará a las 9:00 AM de nuestro próximo día hábil.
                    </span>
                  </div>
                )}

                {/* Resumen */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs text-ink/60">
                    <span>Artículos</span>
                    <span className="font-mono">{totalItems}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-ink/60 border-t border-mist/40 pt-1.5">
                    <span>Despacho</span>
                    <span className="font-mono">{metodoEntrega === "envio" ? "Gratis (Bogotá)" : "Retiro en local"}</span>
                  </div>
                  <div className="flex items-center justify-between border-t border-mist/40 pt-2 font-display text-base font-bold text-ink">
                    <span>Total estimado</span>
                    <span className="font-mono text-signal">{formatoPrecio(totalPrecio)}</span>
                  </div>
                </div>

                {/* Botones de acción */}
                <div className="flex flex-col gap-2 pt-2">
                  {(() => {
                    const isBotonDeshabilitado = metodoEntrega === "envio" && !direccion.trim();
                    return (
                      <button
                        type="button"
                        onClick={handleCompra}
                        disabled={usuario ? isBotonDeshabilitado : false}
                        className={`flex w-full items-center justify-center gap-2 rounded-full py-3 text-sm font-semibold text-paper shadow-sm transition-colors cursor-pointer ${
                          usuario && isBotonDeshabilitado
                            ? "bg-ink/30 border border-mist text-ink/40 cursor-not-allowed hover:bg-ink/30"
                            : "bg-circuit hover:bg-signal"
                        }`}
                      >
                        {usuario ? (
                          isBotonDeshabilitado ? (
                            "Ingresa una dirección para comprar"
                          ) : (
                            <>
                              <Send size={14} className="rotate-45" />
                              Confirmar Compra por WhatsApp
                            </>
                          )
                        ) : (
                          "Iniciar sesión para comprar"
                        )}
                      </button>
                    );
                  })()}
                  <button
                    type="button"
                    onClick={vaciarCarrito}
                    className="flex w-full items-center justify-center gap-1 rounded-full border border-mist/80 bg-white hover:bg-red-50 hover:border-red-200 hover:text-red-600 py-2.5 text-xs font-semibold text-ink/60 transition-all cursor-pointer"
                  >
                    <Trash2 size={12} />
                    Vaciar Carrito
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
