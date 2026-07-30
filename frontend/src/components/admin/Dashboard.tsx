import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  Plus,
  Edit2,
  Trash2,
  LogOut,
  ShoppingBag,
  Wrench as ToolIcon,
  Home,
  Check,
  AlertCircle,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3000";

const PRODUCT_CATEGORIES = [
  { value: "celulares", label: "Celulares" },
  { value: "computadores", label: "Computadores (Torre)" },
  { value: "portatiles", label: "Portátiles" },
  { value: "televisores", label: "Televisores" },
  { value: "impresoras", label: "Impresoras" },
  { value: "parlantes", label: "Parlantes" },
  { value: "cables", label: "Cables" },
  { value: "accesorios", label: "Accesorios" },
  { value: "otros", label: "Otros" },
];

const SERVICE_CATEGORIES = [
  { value: "celulares", label: "Celulares" },
  { value: "computadores", label: "Computadores" },
  { value: "portatiles", label: "Portátiles" },
  { value: "televisores", label: "Televisores" },
  { value: "impresoras", label: "Impresoras" },
  { value: "otros", label: "Otros" },
];

const ICONS_OPTIONS = [
  { value: "cel", label: "Smartphone" },
  { value: "pc", label: "Monitor / PC" },
  { value: "port", label: "Laptop" },
  { value: "tv", label: "Televisor" },
  { value: "imp", label: "Impresora" },
  { value: "wrench", label: "Llave / Herramienta" },
];

type Producto = {
  _id: string;
  nombre: string;
  descripcion: string;
  precio: number;
  categoria: string;
  stock: number;
  imagen?: string;
  destacado: boolean;
  disponible: boolean;
};

type Servicio = {
  _id: string;
  nombre: string;
  descripcion: string;
  categoria: string;
  precioAproximado: number;
  icono: string;
  tiempoEstimado: string;
  activo: boolean;
};

export default function Dashboard() {
  const { usuario, token, cargando: authCargando, cerrarSesion } = useAuth();
  const navigate = useNavigate();

  // Estados de carga e interfaz
  const [seccion, setSeccion] = useState<"productos" | "servicios">("productos");
  const [productos, setProductos] = useState<Producto[]>([]);
  const [servicios, setServicios] = useState<Servicio[]>([]);
  const [cargando, setCargando] = useState(true);

  // Estados del Modal
  const [modalAbierto, setModalAbierto] = useState(false);
  const [editandoId, setEditandoId] = useState<string | null>(null);

  // Estado del formulario de Producto
  const [formProd, setFormProd] = useState({
    nombre: "",
    descripcion: "",
    precio: 0,
    categoria: "celulares",
    stock: 0,
    imagen: "",
    destacado: false,
    disponible: true,
  });

  // Estado del formulario de Servicio
  const [formServ, setFormServ] = useState({
    nombre: "",
    descripcion: "",
    categoria: "celulares",
    precioAproximado: 0,
    icono: "wrench",
    tiempoEstimado: "1-2 días",
    activo: true,
  });

  const [guardando, setGuardando] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [subiendoImagen, setSubiendoImagen] = useState(false);

  // Verificar autenticación
  useEffect(() => {
    if (!authCargando) {
      if (!usuario || usuario.rol !== "admin") {
        navigate("/login?redirect=/admin/dashboard");
      }
    }
  }, [usuario, authCargando, navigate]);

  // Cargar datos de la API
  const cargarDatos = async () => {
    setCargando(true);
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [resProd, resServ] = await Promise.all([
        fetch(`${API_URL}/api/productos`, { headers }),
        fetch(`${API_URL}/api/servicios`, { headers }),
      ]);

      const dataProd = await resProd.json();
      const dataServ = await resServ.json();

      if (dataProd.exito) setProductos(dataProd.productos);
      if (dataServ.exito) setServicios(dataServ.servicios);
    } catch (err) {
      console.error("Error al cargar datos del panel:", err);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    if (usuario && usuario.rol === "admin") {
      cargarDatos();
    }
  }, [usuario]);

  // Manejar el cierre de sesión
  const handleLogout = () => {
    cerrarSesion();
    navigate("/");
  };

  // Abrir modal para crear
  const abrirCrear = () => {
    setEditandoId(null);
    setFormError(null);
    setFormProd({
      nombre: "",
      descripcion: "",
      precio: 0,
      categoria: "celulares",
      stock: 0,
      imagen: "",
      destacado: false,
      disponible: true,
    });
    setFormServ({
      nombre: "",
      descripcion: "",
      categoria: "celulares",
      precioAproximado: 0,
      icono: "wrench",
      tiempoEstimado: "1-2 días",
      activo: true,
    });
    setModalAbierto(true);
  };

  // Abrir modal para editar
  const abrirEditar = (item: any) => {
    setEditandoId(item._id);
    setFormError(null);
    if (seccion === "productos") {
      setFormProd({
        nombre: item.nombre,
        descripcion: item.descripcion,
        precio: item.precio,
        categoria: item.categoria,
        stock: item.stock,
        imagen: item.imagen ?? "",
        destacado: item.destacado,
        disponible: item.disponible,
      });
    } else {
      setFormServ({
        nombre: item.nombre,
        descripcion: item.descripcion,
        categoria: item.categoria,
        precioAproximado: item.precioAproximado,
        icono: item.icono,
        tiempoEstimado: item.tiempoEstimado,
        activo: item.activo,
      });
    }
    setModalAbierto(true);
  };

  // Subir imagen a Cloudinary por medio del backend
  const handleUploadImagen = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSubiendoImagen(true);
    setFormError(null);

    const formData = new FormData();
    formData.append("imagen", file);

    try {
      const res = await fetch(`${API_URL}/api/productos/upload`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await res.json();

      if (!res.ok || !data.exito) {
        setFormError(data.mensaje ?? "Ocurrió un error al subir la imagen.");
        return;
      }

      setFormProd((prev) => ({ ...prev, imagen: data.url }));
    } catch (err) {
      console.error("Error al subir imagen:", err);
      setFormError("Error de red al intentar subir la imagen.");
    } finally {
      setSubiendoImagen(false);
    }
  };

  // Guardar datos (Crear o Editar)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGuardando(true);
    setFormError(null);

    const esProducto = seccion === "productos";
    const url = esProducto
      ? `${API_URL}/api/productos${editandoId ? `/${editandoId}` : ""}`
      : `${API_URL}/api/servicios${editandoId ? `/${editandoId}` : ""}`;

    const method = editandoId ? "PUT" : "POST";
    const payload = esProducto ? formProd : formServ;

    try {
      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok || !data.exito) {
        setFormError(data.mensaje ?? "Ocurrió un error al guardar.");
        return;
      }

      setModalAbierto(false);
      cargarDatos();
    } catch (err) {
      console.error(err);
      setFormError("No se pudo conectar con el servidor.");
    } finally {
      setGuardando(false);
    }
  };

  // Eliminar un elemento
  const handleEliminar = async (id: string) => {
    if (!confirm(`¿Estás seguro de que deseas eliminar este ${seccion === "productos" ? "producto" : "servicio"}?`)) {
      return;
    }

    const url = seccion === "productos"
      ? `${API_URL}/api/productos/${id}`
      : `${API_URL}/api/servicios/${id}`;

    try {
      const res = await fetch(url, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();
      if (res.ok && data.exito) {
        cargarDatos();
      } else {
        alert(data.mensaje ?? "Error al eliminar.");
      }
    } catch (err) {
      console.error(err);
      alert("Error de conexión al eliminar.");
    }
  };

  if (authCargando || !usuario || usuario.rol !== "admin") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-paper">
        <p className="text-ink/60 animate-pulse font-sans">Verificando credenciales...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-paper font-sans text-ink">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-mist bg-white/80 backdrop-blur-md px-6 py-4 md:px-10">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-ink text-paper font-display text-lg font-bold">
              CE
            </span>
            <div>
              <h1 className="font-display text-base font-bold text-ink leading-tight">
                Panel de Administración
              </h1>
              <p className="text-xs text-ink/50">José Jimmy Roncancio</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              to="/"
              className="flex items-center gap-1.5 rounded-full border border-mist px-4 py-2 text-xs font-medium text-ink transition-colors hover:bg-mist"
            >
              <Home size={14} />
              Ver tienda
            </Link>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 rounded-full bg-red-50 border border-red-100 px-4 py-2 text-xs font-medium text-red-600 transition-colors hover:bg-red-100"
            >
              <LogOut size={14} />
              Salir
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-6 py-10 md:px-10">
        {/* Stats */}
        <div className="mb-10 grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="flex items-center gap-5 rounded-2xl border border-mist bg-white p-6">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-signal/15 text-circuit">
              <ShoppingBag size={22} />
            </span>
            <div>
              <p className="text-2xl font-bold font-display">{productos.length}</p>
              <p className="text-xs text-ink/50 uppercase tracking-wider font-mono">
                Productos en catálogo
              </p>
            </div>
          </div>
          <div className="flex items-center gap-5 rounded-2xl border border-mist bg-white p-6">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-spark/15 text-circuit">
              <ToolIcon size={22} />
            </span>
            <div>
              <p className="text-2xl font-bold font-display">{servicios.length}</p>
              <p className="text-xs text-ink/50 uppercase tracking-wider font-mono">
                Servicios disponibles
              </p>
            </div>
          </div>
        </div>

        {/* Section Tabs & Add Button */}
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex rounded-xl bg-mist/65 p-1">
            <button
              onClick={() => setSeccion("productos")}
              className={`rounded-lg px-4 py-2 text-xs font-semibold transition-all ${
                seccion === "productos"
                  ? "bg-white text-ink shadow-sm"
                  : "text-ink/60 hover:text-ink"
              }`}
            >
              Productos
            </button>
            <button
              onClick={() => setSeccion("servicios")}
              className={`rounded-lg px-4 py-2 text-xs font-semibold transition-all ${
                seccion === "servicios"
                  ? "bg-white text-ink shadow-sm"
                  : "text-ink/60 hover:text-ink"
              }`}
            >
              Servicios
            </button>
          </div>

          <button
            onClick={abrirCrear}
            className="flex items-center justify-center gap-1.5 rounded-full bg-ink px-5 py-2.5 text-xs font-medium text-paper transition-opacity hover:opacity-90"
          >
            <Plus size={16} />
            Agregar {seccion === "productos" ? "Producto" : "Servicio"}
          </button>
        </div>

        {/* Table / List */}
        {cargando ? (
          <div className="flex h-60 items-center justify-center rounded-2xl border border-mist bg-white">
            <p className="text-ink/50 animate-pulse text-sm">Cargando base de datos...</p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-mist bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-mist bg-mist/20 text-xs font-semibold uppercase tracking-wider font-mono text-ink/65">
                    <th className="p-4">Nombre</th>
                    <th className="p-4">Categoría</th>
                    <th className="p-4">Precio</th>
                    <th className="p-4">{seccion === "productos" ? "Stock" : "Tiempo"}</th>
                    <th className="p-4">Estado</th>
                    <th className="p-4 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-mist text-sm">
                  {seccion === "productos" ? (
                    productos.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="p-8 text-center text-ink/40">
                          No hay productos registrados
                        </td>
                      </tr>
                    ) : (
                      productos.map((p) => (
                        <tr key={p._id} className="hover:bg-paper/40">
                          <td className="p-4">
                            <div className="flex items-center gap-3">
                              {p.imagen ? (
                                <img
                                  src={p.imagen}
                                  alt={p.nombre}
                                  className="h-10 w-10 shrink-0 rounded-lg object-cover border border-mist/80 bg-paper"
                                />
                              ) : (
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-mist bg-paper/60 text-[10px] font-bold text-ink/40">
                                  SIN IMG
                                </div>
                              )}
                              <div>
                                <div className="font-semibold text-ink leading-snug">{p.nombre}</div>
                                <div className="text-xs text-ink/45 line-clamp-1 max-w-xs">
                                  {p.descripcion}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="p-4 capitalize font-mono text-xs text-signal">
                            {p.categoria}
                          </td>
                          <td className="p-4 font-mono font-medium text-ink">
                            ${p.precio.toLocaleString("es-CO")}
                          </td>
                          <td className="p-4 font-mono text-xs">{p.stock} uds</td>
                          <td className="p-4">
                            <span
                              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                                p.disponible
                                  ? "bg-green-50 text-green-700"
                                  : "bg-red-50 text-red-700"
                              }`}
                            >
                              {p.disponible ? "Disponible" : "Sin Stock"}
                            </span>
                          </td>
                          <td className="p-4 text-right">
                            <div className="flex justify-end gap-1.5">
                              <button
                                onClick={() => abrirEditar(p)}
                                className="rounded-lg p-2 text-ink/60 transition-colors hover:bg-mist hover:text-ink"
                              >
                                <Edit2 size={15} />
                              </button>
                              <button
                                onClick={() => handleEliminar(p._id)}
                                className="rounded-lg p-2 text-red-600 transition-colors hover:bg-red-50 hover:text-red-700"
                              >
                                <Trash2 size={15} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )
                  ) : servicios.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-ink/40">
                        No hay servicios registrados
                      </td>
                    </tr>
                  ) : (
                    servicios.map((s) => (
                      <tr key={s._id} className="hover:bg-paper/40">
                        <td className="p-4">
                          <div className="font-semibold text-ink">{s.nombre}</div>
                          <div className="text-xs text-ink/45 line-clamp-1 max-w-xs">
                            {s.descripcion}
                          </div>
                        </td>
                        <td className="p-4 capitalize font-mono text-xs text-signal">
                          {s.categoria}
                        </td>
                        <td className="p-4 font-mono font-medium text-ink">
                          {s.precioAproximado > 0
                            ? `$${s.precioAproximado.toLocaleString("es-CO")}`
                            : "Diagnóstico"}
                        </td>
                        <td className="p-4 text-xs font-mono">{s.tiempoEstimado}</td>
                        <td className="p-4">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                              s.activo
                                ? "bg-green-50 text-green-700"
                                : "bg-red-50 text-red-700"
                            }`}
                          >
                            {s.activo ? "Activo" : "Inactivo"}
                          </span>
                        </td>
                        <td className="p-4 text-right">
                          <div className="flex justify-end gap-1.5">
                            <button
                              onClick={() => abrirEditar(s)}
                              className="rounded-lg p-2 text-ink/60 transition-colors hover:bg-mist hover:text-ink"
                            >
                              <Edit2 size={15} />
                            </button>
                            <button
                              onClick={() => handleEliminar(s._id)}
                              className="rounded-lg p-2 text-red-600 transition-colors hover:bg-red-50 hover:text-red-700"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* Modal CRUD */}
      <AnimatePresence>
        {modalAbierto && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/50 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-xl overflow-hidden rounded-3xl border border-mist bg-white shadow-2xl"
            >
              <div className="border-b border-mist bg-paper/50 px-6 py-4">
                <h2 className="font-display text-base font-bold text-ink">
                  {editandoId ? "Editar" : "Agregar"}{" "}
                  {seccion === "productos" ? "Producto" : "Servicio"}
                </h2>
              </div>

              <form onSubmit={handleSubmit} className="p-6">
                {formError && (
                  <div className="mb-4 flex items-center gap-2 rounded-xl bg-red-50 border border-red-100 p-3 text-xs font-medium text-red-600">
                    <AlertCircle size={14} />
                    {formError}
                  </div>
                )}

                {seccion === "productos" ? (
                  // Campos Producto
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-medium text-ink/60">Nombre</label>
                        <input
                          type="text"
                          required
                          value={formProd.nombre}
                          onChange={(e) => setFormProd({ ...formProd, nombre: e.target.value })}
                          className="w-full rounded-xl border border-mist bg-paper px-3.5 py-2 text-sm text-ink outline-none transition-colors focus:border-signal"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-medium text-ink/60">Categoría</label>
                        <select
                          value={formProd.categoria}
                          onChange={(e) => setFormProd({ ...formProd, categoria: e.target.value })}
                          className="w-full rounded-xl border border-mist bg-paper px-3 py-2 text-sm text-ink outline-none transition-colors focus:border-signal"
                        >
                          {PRODUCT_CATEGORIES.map((c) => (
                            <option key={c.value} value={c.value}>
                              {c.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-medium text-ink/60">Precio (COP)</label>
                        <input
                          type="number"
                          required
                          min={0}
                          value={formProd.precio || ""}
                          onChange={(e) => setFormProd({ ...formProd, precio: Number(e.target.value) })}
                          className="w-full rounded-xl border border-mist bg-paper px-3.5 py-2 text-sm text-ink outline-none transition-colors focus:border-signal"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-medium text-ink/60">Stock</label>
                        <input
                          type="number"
                          required
                          min={0}
                          value={formProd.stock || ""}
                          onChange={(e) => setFormProd({ ...formProd, stock: Number(e.target.value) })}
                          className="w-full rounded-xl border border-mist bg-paper px-3.5 py-2 text-sm text-ink outline-none transition-colors focus:border-signal"
                        />
                      </div>
                    </div>

                    {/* Subida de Imagen a Cloudinary */}
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-ink/60">
                        Imagen del Producto
                      </label>
                      {formProd.imagen ? (
                        <div className="relative flex items-center gap-4 rounded-xl border border-mist bg-paper p-3">
                          <img
                            src={formProd.imagen}
                            alt="Vista previa"
                            className="h-16 w-16 rounded-lg object-cover border border-mist/80 bg-white"
                          />
                          <div className="flex flex-col">
                            <span className="text-xs font-semibold text-ink">Imagen subida con éxito</span>
                            <button
                              type="button"
                              onClick={() => setFormProd((prev) => ({ ...prev, imagen: "" }))}
                              className="mt-1 text-left text-xs font-medium text-red-600 hover:underline"
                            >
                              Eliminar imagen
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="relative flex flex-col items-center justify-center rounded-xl border border-dashed border-mist bg-paper/50 py-6 px-4 text-center transition-colors hover:bg-paper cursor-pointer">
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleUploadImagen}
                            disabled={subiendoImagen}
                            className="absolute inset-0 cursor-pointer opacity-0"
                          />
                          {subiendoImagen ? (
                            <p className="text-xs text-ink/60 animate-pulse">Subiendo imagen a la nube...</p>
                          ) : (
                            <>
                              <span className="text-xs font-semibold text-signal">Selecciona una imagen</span>
                              <span className="mt-0.5 text-[10px] text-ink/40">PNG, JPG, JPEG hasta 5MB</span>
                            </>
                          )}
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-medium text-ink/60">Descripción</label>
                      <textarea
                        required
                        rows={3}
                        value={formProd.descripcion}
                        onChange={(e) => setFormProd({ ...formProd, descripcion: e.target.value })}
                        className="w-full rounded-xl border border-mist bg-paper px-3.5 py-2 text-sm text-ink outline-none transition-colors focus:border-signal"
                      />
                    </div>

                    <div className="flex gap-6 pt-2">
                      <label className="flex items-center gap-2 text-xs font-semibold text-ink/80 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={formProd.destacado}
                          onChange={(e) => setFormProd({ ...formProd, destacado: e.target.checked })}
                          className="h-4 w-4 rounded border-mist text-signal focus:ring-0"
                        />
                        Destacado en Inicio
                      </label>
                      <label className="flex items-center gap-2 text-xs font-semibold text-ink/80 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={formProd.disponible}
                          onChange={(e) => setFormProd({ ...formProd, disponible: e.target.checked })}
                          className="h-4 w-4 rounded border-mist text-signal focus:ring-0"
                        />
                        Disponible (para reserva)
                      </label>
                    </div>
                  </div>
                ) : (
                  // Campos Servicio
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-medium text-ink/60">Nombre</label>
                        <input
                          type="text"
                          required
                          value={formServ.nombre}
                          onChange={(e) => setFormServ({ ...formServ, nombre: e.target.value })}
                          className="w-full rounded-xl border border-mist bg-paper px-3.5 py-2 text-sm text-ink outline-none transition-colors focus:border-signal"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-medium text-ink/60">Categoría</label>
                        <select
                          value={formServ.categoria}
                          onChange={(e) => setFormServ({ ...formServ, categoria: e.target.value })}
                          className="w-full rounded-xl border border-mist bg-paper px-3 py-2 text-sm text-ink outline-none transition-colors focus:border-signal"
                        >
                          {SERVICE_CATEGORIES.map((c) => (
                            <option key={c.value} value={c.value}>
                              {c.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                      <div className="sm:col-span-2">
                        <label className="mb-1 block text-xs font-medium text-ink/60">
                          Precio Aproximado (COP, 0 = según diagnóstico)
                        </label>
                        <input
                          type="number"
                          required
                          min={0}
                          value={formServ.precioAproximado || ""}
                          onChange={(e) => setFormServ({ ...formServ, precioAproximado: Number(e.target.value) })}
                          className="w-full rounded-xl border border-mist bg-paper px-3.5 py-2 text-sm text-ink outline-none transition-colors focus:border-signal"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-medium text-ink/60">Icono</label>
                        <select
                          value={formServ.icono}
                          onChange={(e) => setFormServ({ ...formServ, icono: e.target.value })}
                          className="w-full rounded-xl border border-mist bg-paper px-3 py-2 text-sm text-ink outline-none transition-colors focus:border-signal"
                        >
                          {ICONS_OPTIONS.map((i) => (
                            <option key={i.value} value={i.value}>
                              {i.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-medium text-ink/60">
                        Tiempo Estimado (ej. 2-3 días hábiles)
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="1-2 días"
                        value={formServ.tiempoEstimado}
                        onChange={(e) => setFormServ({ ...formServ, tiempoEstimado: e.target.value })}
                        className="w-full rounded-xl border border-mist bg-paper px-3.5 py-2 text-sm text-ink outline-none transition-colors focus:border-signal"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-medium text-ink/60">Descripción</label>
                      <textarea
                        required
                        rows={3}
                        value={formServ.descripcion}
                        onChange={(e) => setFormServ({ ...formServ, descripcion: e.target.value })}
                        className="w-full rounded-xl border border-mist bg-paper px-3.5 py-2 text-sm text-ink outline-none transition-colors focus:border-signal"
                      />
                    </div>

                    <div className="pt-2">
                      <label className="flex items-center gap-2 text-xs font-semibold text-ink/80 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={formServ.activo}
                          onChange={(e) => setFormServ({ ...formServ, activo: e.target.checked })}
                          className="h-4 w-4 rounded border-mist text-signal focus:ring-0"
                        />
                        Servicio Activo (se muestra al público)
                      </label>
                    </div>
                  </div>
                )}

                <div className="mt-6 flex justify-end gap-2 border-t border-mist/50 pt-4">
                  <button
                    type="button"
                    onClick={() => setModalAbierto(false)}
                    className="rounded-full border border-mist bg-white px-5 py-2 text-xs font-medium text-ink transition-colors hover:bg-mist"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={guardando || subiendoImagen}
                    className="flex items-center gap-1.5 rounded-full bg-ink px-6 py-2 text-xs font-medium text-paper transition-opacity hover:opacity-90 disabled:opacity-50"
                  >
                    {guardando ? (
                      "Guardando..."
                    ) : (
                      <>
                        <Check size={14} />
                        Guardar Cambios
                      </>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
