import { useState, type FormEvent } from "react";
import { motion } from "motion/react";
import { Clock, MapPin, Phone } from "lucide-react";
import { SectionHeading } from "./Servicios";
import { whatsappLink } from "../lib/whatsapp";
import PoliticaDatosModal from "./PoliticaDatosModal";

export default function Contacto() {
  const [modalPoliticaAbierto, setModalPoliticaAbierto] = useState(false);
  const [aceptaPolitica, setAceptaPolitica] = useState(false);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!aceptaPolitica) return;

    const form = new FormData(e.currentTarget);
    const nombre = form.get("nombre") as string;
    const correo = form.get("correo") as string;
    const telefono = form.get("telefono") as string;
    const mensaje = form.get("mensaje") as string;

    const telefonoTexto = telefono ? ` y mi teléfono es ${telefono}` : "";
    const mensajeWa = `Hola, soy ${nombre}. Mi correo es ${correo}${telefonoTexto}. Te escribo por lo siguiente:\n\n${mensaje}`;
    const link = whatsappLink(mensajeWa);

    // Redirigir de inmediato a WhatsApp sin pasar por el servidor
    window.location.href = link;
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
            <a
              href="https://share.google/1Dj3rZ0AKiBbTEU0W"
              target="_blank"
              rel="noreferrer"
              className="block transition-transform hover:scale-[1.01]"
            >
              <InfoCard icon={MapPin} title="Ubicación" text="Bogotá, Colombia — Ver en Google Maps →" />
            </a>
            <InfoCard icon={Clock} title="Horario" text="Lunes a sábado, 9:00 a.m. – 8:00 p.m." />
            <InfoCard icon={Phone} title="Teléfono / WhatsApp" text="+57 313 250 6003" />

            {/* Mapa de Google Maps */}
            <div className="overflow-hidden rounded-2xl border border-mist bg-white p-1.5 shadow-sm h-60">
              <iframe
                src="https://maps.google.com/maps?q=La%20Computadora%20Express%20Bogota&t=&z=15&ie=UTF8&iwloc=&output=embed"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen={true}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="La Computadora Express Ubicación"
                className="rounded-xl"
              />
            </div>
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

            <div className="flex items-start gap-2.5 pt-1">
              <input
                id="acepta-politica-contacto"
                type="checkbox"
                required
                checked={aceptaPolitica}
                onChange={(e) => setAceptaPolitica(e.target.checked)}
                className="mt-0.5 h-4 w-4 shrink-0 rounded border-mist text-signal focus:ring-0 cursor-pointer"
              />
              <label htmlFor="acepta-politica-contacto" className="text-xs leading-normal text-ink/70">
                Acepto el tratamiento de mis datos personales según la{" "}
                <button
                  type="button"
                  onClick={() => setModalPoliticaAbierto(true)}
                  className="font-semibold text-signal underline hover:text-circuit cursor-pointer"
                >
                  Ley 1581 de 2012
                </button>
              </label>
            </div>

            <button
              type="submit"
              disabled={!aceptaPolitica}
              className="w-full rounded-full bg-ink px-6 py-3.5 text-sm font-medium text-paper transition-opacity hover:opacity-90 disabled:opacity-50 cursor-pointer"
            >
              Enviar mensaje
            </button>
          </motion.form>

          <PoliticaDatosModal
            isOpen={modalPoliticaAbierto}
            onClose={() => setModalPoliticaAbierto(false)}
          />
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
