import { useState, FormEvent } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { ArrowLeft, Mail } from "lucide-react";
import { motion } from "motion/react";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3000";

export default function OlvidePassword() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const rawRedirect = searchParams.get("redirect") ?? "/";
  const redirect = rawRedirect.startsWith("/") && !rawRedirect.startsWith("//") ? rawRedirect : "/";

  const [email, setEmail] = useState("");
  const [cargando, setCargando] = useState(false);
  const [mensaje, setMensaje] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setCargando(true);
    setError(null);
    setMensaje(null);

    try {
      const res = await fetch(`${API_URL}/api/auth/solicitar-restablecer`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();

      if (!res.ok || !data.exito) {
        setError(data.mensaje ?? "Ocurrió un error. Revisa tus datos.");
        return;
      }

      setMensaje(data.mensaje);
      setEmail("");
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
        to={`/login?redirect=${encodeURIComponent(redirect)}`}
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
            Recuperar Contraseña
          </h1>
          <p className="mt-1.5 text-xs text-ink/50">
            Ingresa tu correo para recibir las instrucciones de restablecimiento.
          </p>
        </div>

        {mensaje && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-6 rounded-2xl border border-green-100 bg-green-50 p-4 text-xs font-medium text-green-700"
          >
            {mensaje}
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

          <button
            type="submit"
            disabled={cargando}
            className="w-full rounded-full bg-ink py-3.5 text-sm font-medium text-paper transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {cargando ? "Enviando enlace..." : "Enviar enlace de recuperación"}
          </button>
        </form>

        <div className="mt-8 text-center border-t border-mist pt-6">
          <p className="text-xs text-ink/50">
            ¿Recordaste tu contraseña?{" "}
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
