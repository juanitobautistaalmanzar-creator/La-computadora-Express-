import { useState, type FormEvent, useEffect } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { ArrowLeft, KeyRound } from "lucide-react";
import { motion } from "motion/react";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3000";

export default function RestablecerPassword() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") ?? "";

  const [password, setPassword] = useState("");
  const [confirmarPassword, setConfirmarPassword] = useState("");
  const [cargando, setCargando] = useState(false);
  const [mensajeExito, setMensajeExito] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) {
      setError("Falta el token de recuperación. Vuelve a solicitar el enlace.");
    }
  }, [token]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!token) {
      setError("No se puede restablecer la contraseña sin un token válido.");
      return;
    }

    if (password.length < 6) {
      setError("La contraseña debe tener al menos 6 caracteres.");
      return;
    }

    if (password !== confirmarPassword) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    setCargando(true);
    setError(null);
    setMensajeExito(null);

    try {
      const res = await fetch(`${API_URL}/api/auth/restablecer-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });

      const data = await res.json();

      if (!res.ok || !data.exito) {
        setError(data.mensaje ?? "Ocurrió un error al intentar restablecer la contraseña.");
        return;
      }

      setMensajeExito(data.mensaje);
      setPassword("");
      setConfirmarPassword("");
      
      // Redirigir al login tras 3 segundos
      setTimeout(() => {
        navigate("/login");
      }, 3000);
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
        to="/login"
        className="absolute top-6 left-6 flex items-center gap-2 rounded-full border border-mist bg-white px-4 py-2 text-xs font-medium text-ink transition-colors hover:bg-mist"
      >
        <ArrowLeft size={14} />
        Volver a ingresar
      </Link>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md overflow-hidden rounded-3xl border border-mist bg-white p-8 shadow-xl"
      >
        <div className="mb-8 text-center">
          <span className="font-mono text-[10px] uppercase tracking-widest text-signal">
            Seguridad
          </span>
          <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-ink">
            Nueva Contraseña
          </h1>
          <p className="mt-1.5 text-xs text-ink/50">
            Ingresa tu nueva contraseña para acceder a Computadora Express.
          </p>
        </div>

        {mensajeExito && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-6 rounded-2xl border border-green-100 bg-green-50 p-4 text-xs font-medium text-green-700"
          >
            {mensajeExito} Redirigiendo a inicio de sesión...
          </motion.div>
        )}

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
              Nueva Contraseña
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
                className="w-full rounded-xl border border-mist bg-paper py-3.5 pr-4 pl-12 text-sm text-ink outline-none transition-colors placeholder:text-ink/35 focus:border-signal"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-ink/65">
              Confirmar Contraseña
            </label>
            <div className="relative">
              <span className="absolute top-1/2 left-4 -translate-y-1/2 text-ink/35">
                <KeyRound size={16} />
              </span>
              <input
                type="password"
                required
                value={confirmarPassword}
                onChange={(e) => setConfirmarPassword(e.target.value)}
                placeholder="Repite tu contraseña"
                className="w-full rounded-xl border border-mist bg-paper py-3.5 pr-4 pl-12 text-sm text-ink outline-none transition-colors placeholder:text-ink/35 focus:border-signal"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={cargando || !token}
            className="w-full rounded-full bg-ink py-3.5 text-sm font-medium text-paper transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {cargando ? "Actualizando contraseña..." : "Restablecer Contraseña"}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
