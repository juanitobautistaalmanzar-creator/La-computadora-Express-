import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import ClientDashboard from "./ClientDashboard";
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
  FileText,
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
  { value: "cargadores_portatil", label: "Cargadores Portátil" },
  { value: "cargadores_celular", label: "Cargadores Celular" },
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

  const formatoPrecio = (valor: number) => {
    return new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      minimumFractionDigits: 0,
    }).format(valor);
  };

  // Estados de carga e interfaz
  const [seccion, setSeccion] = useState<"productos" | "servicios" | "ordenes" | "ventas">("productos");
  const [productos, setProductos] = useState<Producto[]>([]);
  const [servicios, setServicios] = useState<Servicio[]>([]);
  const [ordenes, setOrdenes] = useState<any[]>([]);
  const [compras, setCompras] = useState<any[]>([]);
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
    imagenes: [] as string[],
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

  // Estado del formulario de Orden de Servicio Técnico
  const [formOrd, setFormOrd] = useState({
    usuarioEmail: "",
    numeroOrden: "",
    equipo: "",
    categoria: "portatil",
    descripcion: "",
    estado: "en diagnostico",
    precioAproximado: 0,
    tiempoEstimado: "1-2 días",
    estadoPago: "pendiente",
  });

  const [guardando, setGuardando] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [subiendoImagen, setSubiendoImagen] = useState(false);

  // Verificar autenticación
  useEffect(() => {
    if (!authCargando) {
      if (!usuario) {
        navigate("/login?redirect=/admin/dashboard");
      }
    }
  }, [usuario, authCargando, navigate]);

  // Cargar datos de la API
  const cargarDatos = async () => {
    setCargando(true);
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [resProd, resServ, resOrd, resComp] = await Promise.all([
        fetch(`${API_URL}/api/productos`, { headers }),
        fetch(`${API_URL}/api/servicios`, { headers }),
        fetch(`${API_URL}/api/historial/servicios/admin`, { headers }),
        fetch(`${API_URL}/api/historial/compras/admin`, { headers }),
      ]);

      const dataProd = await resProd.json();
      const dataServ = await resServ.json();
      const dataOrd = await resOrd.json();
      const dataComp = await resComp.json();

      if (dataProd.exito) setProductos(dataProd.productos);
      if (dataServ.exito) setServicios(dataServ.servicios);
      if (dataOrd.exito) setOrdenes(dataOrd.servicios);
      if (dataComp.exito) setCompras(dataComp.compras);
    } catch (err) {
      console.error("Error al cargar datos del panel:", err);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    if (usuario) {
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
      imagenes: [],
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
    setFormOrd({
      usuarioEmail: "",
      numeroOrden: "",
      equipo: "",
      categoria: "portatil",
      descripcion: "",
      estado: "en diagnostico",
      precioAproximado: 0,
      tiempoEstimado: "1-2 días",
      estadoPago: "pendiente",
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
        imagenes: item.imagenes ?? [],
        destacado: item.destacado,
        disponible: item.disponible,
      });
    } else if (seccion === "servicios") {
      setFormServ({
        nombre: item.nombre,
        descripcion: item.descripcion,
        categoria: item.categoria,
        precioAproximado: item.precioAproximado,
        icono: item.icono,
        tiempoEstimado: item.tiempoEstimado,
        activo: item.activo,
      });
    } else {
      setFormOrd({
        usuarioEmail: item.usuarioEmail,
        numeroOrden: item.numeroOrden,
        equipo: item.equipo,
        categoria: item.categoria || "portatil",
        descripcion: item.descripcion,
        estado: item.estado,
        precioAproximado: item.precioAproximado,
        tiempoEstimado: item.tiempoEstimado,
        estadoPago: item.estadoPago || "pendiente",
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

  const handleUploadImagenesAdicionales = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setSubiendoImagen(true);
    setFormError(null);

    const uploadPromises = Array.from(files).map(async (file) => {
      const formData = new FormData();
      formData.append("imagen", file);

      const res = await fetch(`${API_URL}/api/productos/upload`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await res.json();
      if (!res.ok || !data.exito) {
        throw new Error(data.mensaje ?? "Error al subir una de las imágenes.");
      }
      return data.url as string;
    });

    try {
      const urls = await Promise.all(uploadPromises);
      setFormProd((prev) => ({
        ...prev,
        imagenes: [...prev.imagenes, ...urls],
      }));
    } catch (err: any) {
      console.error(err);
      setFormError(err.message ?? "Error de red al subir imágenes adicionales.");
    } finally {
      setSubiendoImagen(false);
    }
  };

  const eliminarImagenAdicional = (index: number) => {
    setFormProd((prev) => ({
      ...prev,
      imagenes: prev.imagenes.filter((_, idx) => idx !== index),
    }));
  };

  // Guardar datos (Crear o Editar)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGuardando(true);
    setFormError(null);

    let url = "";
    let payload = {};

    if (seccion === "productos") {
      url = `${API_URL}/api/productos${editandoId ? `/${editandoId}` : ""}`;
      payload = formProd;
    } else if (seccion === "servicios") {
      url = `${API_URL}/api/servicios${editandoId ? `/${editandoId}` : ""}`;
      payload = formServ;
    } else {
      url = `${API_URL}/api/historial/servicios/admin${editandoId ? `/${editandoId}` : ""}`;
      payload = formOrd;
    }

    const method = editandoId ? "PUT" : "POST";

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
    let tipoTexto = "";
    if (seccion === "productos") tipoTexto = "producto";
    else if (seccion === "servicios") tipoTexto = "servicio";
    else tipoTexto = "ticket de servicio";

    if (!confirm(`¿Estás seguro de que deseas eliminar este ${tipoTexto}?`)) {
      return;
    }

    let url = "";
    if (seccion === "productos") {
      url = `${API_URL}/api/productos/${id}`;
    } else if (seccion === "servicios") {
      url = `${API_URL}/api/servicios/${id}`;
    } else {
      url = `${API_URL}/api/historial/servicios/admin/${id}`;
    }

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

  const habilitarPagoCompra = async (compraId: string) => {
    if (!confirm("¿Deseas habilitar esta factura y marcar el pedido como PAGADO? Esto enviará un correo con la factura PDF al cliente.")) {
      return;
    }

    try {
      const res = await fetch(`${API_URL}/api/historial/compras/admin/${compraId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ estadoPago: "pagado" }),
      });

      const data = res.ok ? await res.json() : null;
      if (data && data.exito) {
        alert("¡Factura habilitada y correo enviado con éxito!");
        cargarDatos();
      } else {
        alert(data?.mensaje ?? "Error al habilitar la factura.");
      }
    } catch (err) {
      console.error(err);
      alert("Error de conexión al habilitar la factura.");
    }
  };

  if (authCargando || !usuario) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-paper">
        <p className="text-ink/60 animate-pulse font-sans">Verificando credenciales...</p>
      </div>
    );
  }

  // Si es un cliente regular, mostrar su panel personalizado de historial
  if (usuario.rol === "cliente") {
    return (
      <ClientDashboard
        usuario={usuario}
        token={token}
        handleLogout={handleLogout}
        API_URL={API_URL}
        formatoPrecio={formatoPrecio}
      />
    );
  }

  return (
    <div className="circuit-grid relative min-h-screen bg-paper font-sans text-ink overflow-hidden">
      {/* Glow ambiental */}
      <div className="pointer-events-none absolute -top-32 right-[-10%] h-[420px] w-[420px] rounded-full bg-spark/15 blur-[110px] z-0" />
      <div className="pointer-events-none absolute bottom-[-10%] left-[-10%] h-[380px] w-[380px] rounded-full bg-signal/10 blur-[120px] z-0" />

      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-mist bg-white/80 backdrop-blur-md px-6 py-4 md:px-10">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div className="flex items-center gap-3.5">
            <img
              src="/logo.png"
              alt="La Computadora Express"
              className="h-8 w-auto object-contain md:h-9"
            />
            <div className="border-l border-mist pl-3 py-0.5">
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
      <main className="relative z-10 mx-auto max-w-7xl px-6 py-10 md:px-10">
        {/* Stats */}
        <div className="mb-10 grid grid-cols-1 gap-5 sm:grid-cols-3">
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
          <div className="flex items-center gap-5 rounded-2xl border border-mist bg-white p-6">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-circuit/10 text-circuit">
              <ToolIcon size={22} className="rotate-45" />
            </span>
            <div>
              <p className="text-2xl font-bold font-display">{ordenes.length}</p>
              <p className="text-xs text-ink/50 uppercase tracking-wider font-mono">
                Órdenes de Servicio
              </p>
            </div>
          </div>
        </div>

        {/* Section Tabs & Add Button */}
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex rounded-xl bg-mist/65 p-1 flex-wrap gap-1 sm:flex-nowrap">
            <button
              onClick={() => setSeccion("productos")}
              className={`rounded-lg px-4 py-2 text-xs font-semibold transition-all cursor-pointer ${
                seccion === "productos"
                  ? "bg-white text-ink shadow-sm"
                  : "text-ink/60 hover:text-ink"
              }`}
            >
              Productos
            </button>
            <button
              onClick={() => setSeccion("servicios")}
              className={`rounded-lg px-4 py-2 text-xs font-semibold transition-all cursor-pointer ${
                seccion === "servicios"
                  ? "bg-white text-ink shadow-sm"
                  : "text-ink/60 hover:text-ink"
              }`}
            >
              Servicios
            </button>
            <button
              onClick={() => setSeccion("ordenes")}
              className={`rounded-lg px-4 py-2 text-xs font-semibold transition-all cursor-pointer ${
                seccion === "ordenes"
                  ? "bg-white text-ink shadow-sm"
                  : "text-ink/60 hover:text-ink"
              }`}
            >
              Órdenes de Servicio
            </button>
            <button
              onClick={() => setSeccion("ventas")}
              className={`rounded-lg px-4 py-2 text-xs font-semibold transition-all cursor-pointer ${
                seccion === "ventas"
                  ? "bg-white text-ink shadow-sm"
                  : "text-ink/60 hover:text-ink"
              }`}
            >
              🛒 Ventas / Pedidos
            </button>
          </div>

          {seccion !== "ventas" && (
            <button
              onClick={abrirCrear}
              className="flex items-center justify-center gap-1.5 rounded-full bg-ink px-5 py-2.5 text-xs font-medium text-paper transition-opacity hover:opacity-90 animate-fade-in cursor-pointer"
            >
              <Plus size={16} />
              Agregar {seccion === "productos" ? "Producto" : seccion === "servicios" ? "Servicio" : "Orden"}
            </button>
          )}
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
                    {seccion === "productos" ? (
                      <>
                        <th className="p-4">Nombre</th>
                        <th className="p-4">Categoría</th>
                        <th className="p-4">Precio</th>
                        <th className="p-4">Stock</th>
                        <th className="p-4">Estado</th>
                      </>
                    ) : seccion === "servicios" ? (
                      <>
                        <th className="p-4">Nombre</th>
                        <th className="p-4">Categoría</th>
                        <th className="p-4">Precio Aprox.</th>
                        <th className="p-4">Tiempo</th>
                        <th className="p-4">Estado</th>
                      </>
                    ) : seccion === "ordenes" ? (
                      <>
                        <th className="p-4">N.º Orden</th>
                        <th className="p-4">Cliente (Email)</th>
                        <th className="p-4">Equipo</th>
                        <th className="p-4">Estado</th>
                        <th className="p-4">Costo / Plazo</th>
                      </>
                    ) : (
                      <>
                        <th className="p-4">N.º Pedido</th>
                        <th className="p-4">Cliente (Email)</th>
                        <th className="p-4">Despacho / Dirección</th>
                        <th className="p-4">Total</th>
                        <th className="p-4">Estado Pago</th>
                      </>
                    )}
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
                                className="rounded-lg p-2 text-ink/60 transition-colors hover:bg-mist hover:text-ink cursor-pointer"
                              >
                                <Edit2 size={15} />
                              </button>
                              <button
                                onClick={() => handleEliminar(p._id)}
                                className="rounded-lg p-2 text-red-600 transition-colors hover:bg-red-50 hover:text-red-700 cursor-pointer"
                              >
                                <Trash2 size={15} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )
                  ) : seccion === "servicios" ? (
                    servicios.length === 0 ? (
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
                                className="rounded-lg p-2 text-ink/60 transition-colors hover:bg-mist hover:text-ink cursor-pointer"
                              >
                                <Edit2 size={15} />
                              </button>
                              <button
                                onClick={() => handleEliminar(s._id)}
                                className="rounded-lg p-2 text-red-600 transition-colors hover:bg-red-50 hover:text-red-700 cursor-pointer"
                              >
                                <Trash2 size={15} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )
                  ) : seccion === "ordenes" ? (
                    ordenes.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="p-8 text-center text-ink/40">
                          No hay órdenes de servicio técnico registradas
                        </td>
                      </tr>
                    ) : (
                      ordenes.map((o) => (
                        <tr key={o._id} className="hover:bg-paper/40">
                          <td className="p-4 font-mono font-bold text-ink">
                            ORD-{o.numeroOrden}
                          </td>
                          <td className="p-4 text-xs font-mono text-ink/80">
                            {o.usuarioEmail}
                          </td>
                          <td className="p-4 font-medium text-ink">
                            {o.equipo}
                          </td>
                          <td className="p-4">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wider font-mono ${
                                o.estado === "listo para entrega"
                                  ? "bg-emerald-50 text-emerald-800 border-emerald-100"
                                  : o.estado === "en reparacion"
                                  ? "bg-signal/10 text-signal border-signal/20"
                                  : "bg-spark/15 text-circuit border-spark/20"
                              }`}
                            >
                              <span className={`h-1.5 w-1.5 rounded-full ${
                                o.estado === "listo para entrega"
                                  ? "bg-emerald-500 animate-pulse"
                                  : "bg-signal"
                              }`} />
                              {o.estado}
                            </span>
                          </td>
                          <td className="p-4 font-mono text-xs">
                            <div className="font-semibold text-ink">
                              {o.precioAproximado > 0 ? `$${o.precioAproximado.toLocaleString("es-CO")}` : "Por Diagnóstico"}
                            </div>
                            <div className="text-[10px] text-ink/50">{o.tiempoEstimado}</div>
                          </td>
                          <td className="p-4 text-right">
                            <div className="flex justify-end gap-1.5">
                              <button
                                onClick={() => descargarPDF("servicios", o._id, o.numeroOrden)}
                                className="rounded-lg p-2 text-ink/60 transition-colors hover:bg-mist hover:text-signal cursor-pointer"
                                title="Descargar Recibo PDF"
                              >
                                <FileText size={15} />
                              </button>
                              <button
                                onClick={() => abrirEditar(o)}
                                className="rounded-lg p-2 text-ink/60 transition-colors hover:bg-mist hover:text-ink cursor-pointer"
                                title="Editar Orden"
                              >
                                <Edit2 size={15} />
                              </button>
                              <button
                                onClick={() => handleEliminar(o._id)}
                                className="rounded-lg p-2 text-red-600 transition-colors hover:bg-red-50 hover:text-red-700 cursor-pointer"
                                title="Eliminar Orden"
                              >
                                <Trash2 size={15} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )
                  ) : (
                    /* Ventas / Pedidos */
                    compras.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="p-8 text-center text-ink/40">
                          No hay compras registradas en la tienda
                        </td>
                      </tr>
                    ) : (
                      compras.map((c) => (
                        <tr key={c._id} className="hover:bg-paper/40">
                          <td className="p-4 font-mono font-bold text-ink text-xs">
                            FAC-{c._id.toString().substring(18).toUpperCase()}
                          </td>
                          <td className="p-4">
                            <div className="font-semibold text-ink text-xs">
                              {c.usuario?.nombre || "Cliente"}
                            </div>
                            <div className="text-[10px] text-ink/50 font-mono">
                              {c.usuario?.email || "Sin email"}
                            </div>
                          </td>
                          <td className="p-4 text-xs">
                            <span className="font-semibold text-ink">
                              {c.metodoEntrega === "envio" ? "🚚 Envío" : "🏪 Retiro"}
                            </span>
                            {c.direccion && (
                              <div className="text-[10px] text-ink/50 mt-0.5 truncate max-w-[200px]" title={c.direccion}>
                                {c.direccion}
                              </div>
                            )}
                          </td>
                          <td className="p-4 font-mono font-semibold text-ink text-xs">
                            {formatoPrecio(c.total)}
                          </td>
                          <td className="p-4">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wider font-mono ${
                                c.estadoPago === "pagado"
                                  ? "bg-emerald-50 text-emerald-800 border-emerald-100"
                                  : "bg-amber-50 text-amber-800 border-amber-100"
                              }`}
                            >
                              <span className={`h-1.5 w-1.5 rounded-full ${
                                c.estadoPago === "pagado" ? "bg-emerald-500" : "bg-amber-500"
                              }`} />
                              {c.estadoPago || "pendiente"}
                            </span>
                          </td>
                          <td className="p-4 text-right">
                            <div className="flex justify-end gap-1.5">
                              {c.estadoPago !== "pagado" ? (
                                <button
                                  onClick={() => habilitarPagoCompra(c._id)}
                                  className="flex items-center gap-1 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 hover:bg-emerald-100 hover:border-emerald-300 px-2.5 py-1.5 text-xs font-semibold cursor-pointer transition-colors"
                                  title="Marcar como PAGADO y enviar factura"
                                >
                                  ✔ Habilitar Factura
                                </button>
                              ) : (
                                <button
                                  onClick={() => descargarPDF("compras", c._id)}
                                  className="rounded-lg p-2 text-ink/60 transition-colors hover:bg-mist hover:text-signal cursor-pointer"
                                  title="Descargar Factura PDF"
                                >
                                  <FileText size={15} />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))
                    )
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
                  {seccion === "productos"
                    ? "Producto"
                    : seccion === "servicios"
                    ? "Servicio"
                    : "Orden de Servicio"}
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
                        <label className="mb-1 block text-xs font-medium text-ink/60">Stock (Uds)</label>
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

                    <div>
                      <label className="mb-1 block text-xs font-medium text-ink/60">Imagen Principal (Portada)</label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="https://ejemplo.com/imagen.jpg"
                          value={formProd.imagen}
                          onChange={(e) => setFormProd({ ...formProd, imagen: e.target.value })}
                          className="flex-1 rounded-xl border border-mist bg-paper px-3.5 py-2 text-sm text-ink outline-none transition-colors focus:border-signal"
                        />
                        <label className="relative flex items-center justify-center rounded-xl border border-mist bg-paper px-4 text-xs font-semibold text-ink cursor-pointer hover:bg-mist/30 transition-colors">
                          {subiendoImagen ? "Subiendo..." : "Subir archivo"}
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleUploadImagen}
                            className="hidden"
                          />
                        </label>
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-medium text-ink/60">Imágenes Adicionales (Carrusel Trasero)</label>
                      
                      {formProd.imagenes && formProd.imagenes.length > 0 && (
                        <div className="mb-3 flex flex-wrap gap-2.5 rounded-xl border border-dashed border-mist bg-paper/40 p-3">
                          {formProd.imagenes.map((imgUrl, idx) => (
                            <div key={idx} className="relative group h-16 w-16 overflow-hidden rounded-lg border border-mist bg-white shadow-sm">
                              <img src={imgUrl} alt={`Adicional ${idx}`} className="h-full w-full object-cover" />
                              <button
                                type="button"
                                onClick={() => eliminarImagenAdicional(idx)}
                                className="absolute inset-0 flex items-center justify-center bg-red-600/85 text-white text-[10px] font-bold opacity-0 group-hover:opacity-100 transition-opacity duration-200 cursor-pointer"
                              >
                                Eliminar
                              </button>
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="flex gap-2">
                        <label className="relative flex-1 flex items-center justify-center gap-1.5 rounded-xl border border-dashed border-mist bg-paper py-2.5 text-xs font-semibold text-ink/65 cursor-pointer hover:bg-mist/30 transition-colors">
                          <span>{subiendoImagen ? "Subiendo..." : "➕ Subir Imágenes Adicionales (Multiselección)"}</span>
                          <input
                            type="file"
                            multiple
                            accept="image/*"
                            onChange={handleUploadImagenesAdicionales}
                            className="hidden"
                          />
                        </label>
                      </div>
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
                ) : seccion === "servicios" ? (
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
                          {ICONS_OPTIONS.map((o) => (
                            <option key={o.value} value={o.value}>
                              {o.label}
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
                ) : (
                  // Campos Orden de Servicio Técnico
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-medium text-ink/60">
                          Email del Cliente (Usuario Registrado)
                        </label>
                        <input
                          type="email"
                          required
                          placeholder="cliente@correo.com"
                          value={formOrd.usuarioEmail}
                          onChange={(e) => setFormOrd({ ...formOrd, usuarioEmail: e.target.value })}
                          className="w-full rounded-xl border border-mist bg-paper px-3.5 py-2 text-sm text-ink outline-none transition-colors focus:border-signal"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-medium text-ink/60">
                          Número de Orden (4 dígitos, ej: 1042)
                        </label>
                        <input
                          type="text"
                          required
                          maxLength={6}
                          placeholder="1042"
                          disabled={!!editandoId}
                          value={formOrd.numeroOrden}
                          onChange={(e) => setFormOrd({ ...formOrd, numeroOrden: e.target.value.replace(/\D/g, "") })}
                          className="w-full rounded-xl border border-mist bg-paper px-3.5 py-2 text-sm text-ink outline-none transition-colors focus:border-signal disabled:opacity-60 font-mono"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-medium text-ink/60">Equipo / Modelo</label>
                        <input
                          type="text"
                          required
                          placeholder='Asus Rog 15"'
                          value={formOrd.equipo}
                          onChange={(e) => setFormOrd({ ...formOrd, equipo: e.target.value })}
                          className="w-full rounded-xl border border-mist bg-paper px-3.5 py-2 text-sm text-ink outline-none transition-colors focus:border-signal"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-medium text-ink/60">Categoría</label>
                        <select
                          value={formOrd.categoria}
                          onChange={(e) => setFormOrd({ ...formOrd, categoria: e.target.value })}
                          className="w-full rounded-xl border border-mist bg-paper px-3 py-2 text-sm text-ink outline-none transition-colors focus:border-signal capitalize"
                        >
                          <option value="portatil">Portátiles</option>
                          <option value="celular">Celulares</option>
                          <option value="tv">Televisores</option>
                          <option value="impresora">Impresoras</option>
                          <option value="otros">Otros</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
                      <div>
                        <label className="mb-1 block text-xs font-medium text-ink/60">Costo Estimado (COP)</label>
                        <input
                          type="number"
                          required
                          value={formOrd.precioAproximado}
                          onChange={(e) => setFormOrd({ ...formOrd, precioAproximado: parseInt(e.target.value) || 0 })}
                          className="w-full rounded-xl border border-mist bg-paper px-3.5 py-2 text-sm text-ink outline-none transition-colors focus:border-signal font-mono"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-medium text-ink/60">Plazo Estimado</label>
                        <input
                          type="text"
                          required
                          placeholder="1-2 días"
                          value={formOrd.tiempoEstimado}
                          onChange={(e) => setFormOrd({ ...formOrd, tiempoEstimado: e.target.value })}
                          className="w-full rounded-xl border border-mist bg-paper px-3.5 py-2 text-sm text-ink outline-none transition-colors focus:border-signal"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-medium text-ink/60">Estado Técnico</label>
                        <select
                          value={formOrd.estado}
                          onChange={(e) => setFormOrd({ ...formOrd, estado: e.target.value })}
                          className="w-full rounded-xl border border-mist bg-paper px-3 py-2 text-sm text-ink outline-none transition-colors focus:border-signal capitalize"
                        >
                          <option value="en diagnostico">En diagnóstico</option>
                          <option value="en reparacion">En reparación</option>
                          <option value="listo para entrega">Listo para entrega</option>
                        </select>
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-medium text-ink/60">Habilitar Factura (Pago)</label>
                        <select
                          value={formOrd.estadoPago}
                          onChange={(e) => setFormOrd({ ...formOrd, estadoPago: e.target.value })}
                          className="w-full rounded-xl border border-mist bg-paper px-3 py-2 text-sm text-ink outline-none transition-colors focus:border-signal capitalize"
                        >
                          <option value="pendiente">Pendiente</option>
                          <option value="pagado">Pagado (Enviar Factura)</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-medium text-ink/60">Falla o Trabajo a Realizar</label>
                      <textarea
                        required
                        rows={3}
                        placeholder="Cambio de pantalla LCD y mantenimiento interno..."
                        value={formOrd.descripcion}
                        onChange={(e) => setFormOrd({ ...formOrd, descripcion: e.target.value })}
                        className="w-full rounded-xl border border-mist bg-paper px-3.5 py-2 text-sm text-ink outline-none transition-colors focus:border-signal"
                      />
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
