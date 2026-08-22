import { useState, type FormEvent } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { ArrowLeft, KeyRound, Mail, User } from "lucide-react";
import { motion } from "motion/react";
import { useSeo } from "../../hooks/useSeo";
import PoliticaDatosModal from "../PoliticaDatosModal";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3000";

export default function Registro() {
  useSeo({
    title: "Crear Cuenta | Computadora Express",
    description: "Regístrate en Computadora Express para realizar compras de tecnología y solicitar servicios técnicos especializados en Bogotá.",
    noIndex: true,
  });

  const { iniciarSesion } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const rawRedirect = searchParams.get("redirect") ?? "/";
  // Evitar vulnerabilidad de redirección abierta (Open Redirect)
  const redirect = rawRedirect.startsWith("/") && !rawRedirect.startsWith("//") ? rawRedirect : "/";

  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [aceptaPolitica, setAceptaPolitica] = useState(false);
  const [modalPoliticaAbierto, setModalPoliticaAbierto] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!aceptaPolitica) {
      setError("Debes aceptar los términos de servicio y la política de privacidad para crear tu cuenta.");
      return;
    }

    setCargando(true);
    setError(null);

    try {
      // 1. Registrar al usuario (siempre se creará como cliente)
      const resRegistro = await fetch(`${API_URL}/api/auth/registro`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nombre, email, password }),
      });

      const dataRegistro = await resRegistro.json();

      if (!resRegistro.ok || !dataRegistro.exito) {
        setError(dataRegistro.mensaje ?? "Ocurrió un error al registrarse. Revisa tus datos.");
        return;
      }

      // 2. Iniciar sesión automáticamente tras el registro exitoso
      const resLogin = await fetch(`${API_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const dataLogin = await resLogin.json();

      if (resLogin.ok && dataLogin.exito) {
        iniciarSesion(dataLogin.token, dataLogin.usuario);
        navigate(redirect);
      } else {
        // Redirigir a login si falla la auto-autenticación
        navigate(`/login?redirect=${encodeURIComponent(redirect)}`);
      }
    } catch (err) {
      console.error(err);
      setError("No pudimos conectar con el servidor. Intenta de nuevo más tarde.");
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="circuit-grid flex min-h-screen items-center justify-center bg-paper px-6 py-12 md:px-10">
      <Link
        to="/"
        className="absolute top-6 left-6 flex items-center gap-2 rounded-full border border-mist bg-white px-4 py-2 text-xs font-medium text-ink transition-colors hover:bg-mist"
      >
        <ArrowLeft size={14} />
        Volver a la tienda
      </Link>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md overflow-hidden rounded-3xl border border-mist bg-white p-8 shadow-xl"
      >
        <div className="mb-8 text-center">
          <span className="font-mono text-[10px] uppercase tracking-widest text-signal">
            Registro de clientes
          </span>
          <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-ink">
            Crea tu cuenta
          </h1>
          <p className="mt-1.5 text-xs text-ink/50">
            Únete a Computadora Express para comprar y apartar servicios
          </p>
        </div>

        {error && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-6 rounded-2xl border border-red-100 bg-red-50 p-4 text-xs font-medium text-red-600"
          >
            {error}
          </motion.div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-ink/65">
              Nombre Completo
            </label>
            <div className="relative">
              <span className="absolute top-1/2 left-4 -translate-y-1/2 text-ink/35">
                <User size={16} />
              </span>
              <input
                type="text"
                required
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                placeholder="Juan Pérez"
                className="w-full rounded-xl border border-mist bg-paper py-3.5 pr-4 pl-12 text-sm text-ink outline-none transition-colors placeholder:text-ink/35 focus:border-signal"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-ink/65">
              Correo Electrónico
            </label>
            <div className="relative">
              <span className="absolute top-1/2 left-4 -translate-y-1/2 text-ink/35">
                <Mail size={16} />
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ejemplo@correo.com"
                className="w-full rounded-xl border border-mist bg-paper py-3.5 pr-4 pl-12 text-sm text-ink outline-none transition-colors placeholder:text-ink/35 focus:border-signal"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-ink/65">
              Contraseña
            </label>
            <div className="relative">
              <span className="absolute top-1/2 left-4 -translate-y-1/2 text-ink/35">
                <KeyRound size={16} />
              </span>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mínimo 6 caracteres"
                minLength={6}
                className="w-full rounded-xl border border-mist bg-paper py-3.5 pr-4 pl-12 text-sm text-ink outline-none transition-colors placeholder:text-ink/35 focus:border-signal"
              />
            </div>
          </div>

          <div className="flex items-start gap-2.5 pt-1">
            <input
              id="acepta-politica"
              type="checkbox"
              required
              checked={aceptaPolitica}
              onChange={(e) => setAceptaPolitica(e.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 rounded border-mist text-signal focus:ring-0 cursor-pointer"
            />
            <label htmlFor="acepta-politica" className="text-xs leading-normal text-ink/70">
              Acepto los{" "}
              <button
                type="button"
                onClick={() => setModalPoliticaAbierto(true)}
                className="font-semibold text-signal underline hover:text-circuit cursor-pointer"
              >
                términos de servicio y la política de privacidad
              </button>
            </label>
          </div>

          <button
            type="submit"
            disabled={cargando || !aceptaPolitica}
            className="w-full rounded-full bg-ink py-3.5 text-sm font-medium text-paper transition-opacity hover:opacity-90 disabled:opacity-50 cursor-pointer"
          >
            {cargando ? "Registrando..." : "Registrarme"}
          </button>
        </form>

        <PoliticaDatosModal
          isOpen={modalPoliticaAbierto}
          onClose={() => setModalPoliticaAbierto(false)}
        />

        <div className="mt-8 text-center border-t border-mist pt-6">
          <p className="text-xs text-ink/50">
            ¿Ya tienes una cuenta?{" "}
            <Link
              to={`/login?redirect=${encodeURIComponent(redirect)}`}
              className="font-medium text-signal hover:underline"
            >
              Inicia sesión aquí
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
