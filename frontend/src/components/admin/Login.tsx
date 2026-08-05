import { useState, type FormEvent } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { ArrowLeft, KeyRound, Mail } from "lucide-react";
import { motion } from "motion/react";
import { useSeo } from "../../hooks/useSeo";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3000";

export default function Login() {
  useSeo({
    title: "Iniciar Sesión | Computadora Express",
    description: "Ingresa a tu cuenta de cliente en Computadora Express para gestionar tus compras de tecnología y servicios técnicos en Bogotá.",
    noIndex: true,
  });

  const { iniciarSesion } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const rawRedirect = searchParams.get("redirect") ?? "/";
  // Evitar vulnerabilidad de redirección abierta (Open Redirect)
  const redirect = rawRedirect.startsWith("/") && !rawRedirect.startsWith("//") ? rawRedirect : "/";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setCargando(true);
    setError(null);

    try {
      const res = await fetch(`${API_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok || !data.exito) {
        setError(data.mensaje ?? "Credenciales inválidas, intenta nuevamente.");
        return;
      }

      iniciarSesion(data.token, data.usuario);

      // Redirección condicionada por rol
      if (data.usuario.rol === "admin") {
        navigate("/admin/dashboard");
      } else {
        navigate(redirect);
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
            Ingreso de usuarios
          </span>
          <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-ink">
            Bienvenido de nuevo
          </h1>
          <p className="mt-1.5 text-xs text-ink/50">
            Ingresa a tu cuenta de Computadora Express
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
                placeholder="••••••••"
                className="w-full rounded-xl border border-mist bg-paper py-3.5 pr-4 pl-12 text-sm text-ink outline-none transition-colors placeholder:text-ink/35 focus:border-signal"
              />
            </div>
            <div className="mt-2 text-right">
              <Link
                to={`/olvide-password?redirect=${encodeURIComponent(redirect)}`}
                className="text-xs font-medium text-signal hover:underline"
              >
                ¿Olvidaste tu contraseña?
              </Link>
            </div>
          </div>

          <button
            type="submit"
            disabled={cargando}
            className="w-full rounded-full bg-ink py-3.5 text-sm font-medium text-paper transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {cargando ? "Iniciando sesión..." : "Ingresar"}
          </button>
        </form>

        <div className="mt-8 text-center border-t border-mist pt-6">
          <p className="text-xs text-ink/50">
            ¿No tienes una cuenta aún?{" "}
            <Link
              to={`/registro?redirect=${encodeURIComponent(redirect)}`}
              className="font-medium text-signal hover:underline"
            >
              Crea una cuenta aquí
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
