import { useState, type FormEvent } from "react";
import { motion } from "motion/react";
import { Clock, MapPin, Phone } from "lucide-react";
import { SectionHeading } from "./Servicios";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3000";

type Estado = "idle" | "enviando" | "exito" | "error";

export default function Contacto() {
  const [estado, setEstado] = useState<Estado>("idle");
  const [errores, setErrores] = useState<string[]>([]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setEstado("enviando");
    setErrores([]);

    const form = new FormData(e.currentTarget);
    const payload = {
      nombre: form.get("nombre"),
      correo: form.get("correo"),
      telefono: form.get("telefono"),
      mensaje: form.get("mensaje"),
    };

    try {
      const res = await fetch(`${API_URL}/api/contacto`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok || !data.exito) {
        setErrores(data.errores ?? [data.mensaje ?? "Ocurrió un error, intenta de nuevo."]);
        setEstado("error");
        return;
      }

      setEstado("exito");
      e.currentTarget.reset();
    } catch {
      setErrores(["No pudimos conectar con el servidor. Intenta de nuevo en un momento."]);
      setEstado("error");
    }
  }

  return (
    <section id="contacto" className="circuit-grid px-6 py-24 md:px-10">
      <div className="mx-auto max-w-7xl">
        <SectionHeading
          eyebrow="hablemos"
          title="Cuéntanos qué le pasa a tu equipo"
          description="Respondemos rápido, sin compromiso."
        />

        <div className="grid grid-cols-1 gap-10 md:grid-cols-5">
          {/* Info */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.5 }}
            className="space-y-5 md:col-span-2"
          >
            <InfoCard icon={MapPin} title="Ubicación" text="Bogotá, Colombia — dirección exacta al confirmar cita" />
            <InfoCard icon={Clock} title="Horario" text="Lunes a sábado, 9:00 a.m. – 6:00 p.m." />
            <InfoCard icon={Phone} title="Teléfono / WhatsApp" text="+57 300 000 0000" />
          </motion.div>

          {/* Form */}
          <motion.form
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.5, delay: 0.1 }}
            onSubmit={onSubmit}
            className="space-y-4 rounded-2xl border border-mist bg-white p-7 md:col-span-3"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Nombre" name="nombre" required />
              <Field label="Correo" name="correo" type="email" required />
            </div>
            <Field label="Teléfono (opcional)" name="telefono" />
            <div>
              <label className="mb-1.5 block text-xs font-medium text-ink/60">Mensaje</label>
              <textarea
                name="mensaje"
                required
                rows={4}
                placeholder="Cuéntanos qué equipo tienes y qué le pasa..."
                className="w-full rounded-xl border border-mist bg-paper px-4 py-3 text-sm text-ink outline-none transition-colors placeholder:text-ink/35 focus:border-signal"
              />
            </div>

            {estado === "error" && (
              <ul className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
                {errores.map((err) => (
                  <li key={err}>{err}</li>
                ))}
              </ul>
            )}

            {estado === "exito" && (
              <p className="rounded-lg bg-signal/10 px-4 py-3 text-sm text-circuit">
                ¡Gracias! Recibimos tu mensaje y te contactaremos pronto.
              </p>
            )}

            <button
              type="submit"
              disabled={estado === "enviando"}
              className="w-full rounded-full bg-ink px-6 py-3.5 text-sm font-medium text-paper transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {estado === "enviando" ? "Enviando..." : "Enviar mensaje"}
            </button>
          </motion.form>
        </div>
      </div>
    </section>
  );
}

function InfoCard({
  icon: Icon,
  title,
  text,
}: {
  icon: React.ComponentType<{ size?: number }>;
  title: string;
  text: string;
}) {
  return (
    <div className="flex items-start gap-4 rounded-2xl border border-mist bg-white p-5">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-mist text-circuit">
        <Icon size={17} />
      </span>
      <div>
        <p className="text-sm font-medium text-ink">{title}</p>
        <p className="text-sm text-ink/55">{text}</p>
      </div>
    </div>
  );
}

function Field({
  label,
  name,
  type = "text",
  required,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-medium text-ink/60">{label}</label>
      <input
        type={type}
        name={name}
        required={required}
        className="w-full rounded-xl border border-mist bg-paper px-4 py-3 text-sm text-ink outline-none transition-colors focus:border-signal"
      />
    </div>
  );
}
