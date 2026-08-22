import { Link } from "react-router-dom";
import { ArrowLeft, ShieldCheck, Building2, FileText, Mail, Phone, MapPin } from "lucide-react";
import Navbar from "./Navbar";
import Footer from "./Footer";
import WhatsAppButton from "./WhatsAppButton";
import { useSeo } from "../hooks/useSeo";

export default function PoliticaDatos() {
  useSeo({
    title: "Política de Tratamiento de Datos Personales (Ley 1581) | Computadora Express",
    description: "Conoce nuestra política oficial de privacidad y tratamiento de datos personales de acuerdo con la Ley 1581 de 2012 de Colombia.",
    keywords: "politica de datos, ley 1581 de 2012, habeas data bogota, privacidad computadora express",
  });

  return (
    <div className="min-h-screen bg-paper flex flex-col">
      <Navbar />
      
      <main className="flex-1 mx-auto max-w-4xl px-6 py-28 md:px-10">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-full border border-mist bg-white px-4 py-2 text-xs font-medium text-ink transition-colors hover:bg-mist mb-8"
        >
          <ArrowLeft size={14} />
          Volver a la tienda
        </Link>

        <div className="overflow-hidden rounded-3xl border border-mist bg-white p-8 sm:p-12 shadow-xl">
          <div className="mb-8 border-b border-mist pb-6">
            <div className="flex items-center gap-3 mb-2">
              <ShieldCheck size={28} className="text-signal" />
              <span className="font-mono text-xs uppercase tracking-widest text-signal">
                Habeas Data — Ley 1581 de 2012
              </span>
            </div>
            <h1 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              Política de Tratamiento de Datos Personales
            </h1>
            <p className="mt-2 text-xs text-ink/60 font-mono">
              Vigente para Colombia — COMPUTADORA EXPRESS (Bogotá D.C.)
            </p>
          </div>

          <div className="space-y-8 text-sm text-ink/80 leading-relaxed">
            {/* 1. Responsable */}
            <section className="rounded-2xl border border-signal/20 bg-signal/5 p-6 space-y-3">
              <h2 className="font-display text-lg font-semibold text-ink flex items-center gap-2">
                <Building2 size={20} className="text-signal" />
                1. Identificación del Responsable del Tratamiento
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <strong className="text-ink">Establecimiento Comercial:</strong>
                  <p>COMPUTADORA EXPRESS</p>
                </div>
                <div>
                  <strong className="text-ink">Representante Legal / Encargado:</strong>
                  <p>Jimmy Roncancio</p>
                </div>
                <div>
                  <strong className="text-ink flex items-center gap-1">
                    <MapPin size={13} className="text-signal" />
                    Dirección Física:
                  </strong>
                  <p>Cr 77a No. 66-39, Barrio Villa Luz, Bogotá D.C.</p>
                </div>
                <div>
                  <strong className="text-ink flex items-center gap-1">
                    <Mail size={13} className="text-signal" />
                    Correo Electrónico:
                  </strong>
                  <p>jjimmyroncancio@gmail.com</p>
                </div>
                <div>
                  <strong className="text-ink flex items-center gap-1">
                    <Phone size={13} className="text-signal" />
                    WhatsApp de Atención:
                  </strong>
                  <p>+57 313 250 6003</p>
                </div>
              </div>
            </section>

            {/* 2. Marco Legal */}
            <section>
              <h2 className="font-display text-lg font-semibold text-ink mb-3 flex items-center gap-2">
                <FileText size={20} className="text-signal" />
                2. Marco Legal y Normativo
              </h2>
              <p>
                La presente política se rige bajo los lineamientos del <strong>Artículo 15 de la Constitución Política de Colombia</strong>, la <strong>Ley Estatutaria 1581 de 2012</strong>, el <strong>Decreto 1377 de 2013</strong> y demás normas concordantes que regulan el derecho de Habeas Data para la recolección, almacenamiento, uso, circulación y supresión de datos personales en el territorio colombiano.
              </p>
            </section>

            {/* 3. Datos recolectados */}
            <section>
              <h2 className="font-display text-lg font-semibold text-ink mb-3">
                3. Datos Personales Recolectados
              </h2>
              <p>
                COMPUTADORA EXPRESS recolecta datos personales indispensables para la prestación de sus servicios comerciales de venta de tecnología y soporte técnico especializado. Los datos recolectados en nuestros formularios y canales oficiales incluyen:
              </p>
              <ul className="list-disc pl-6 mt-2 space-y-1 text-ink/75">
                <li>Nombres y apellidos completos.</li>
                <li>Correo electrónico de contacto.</li>
                <li>Número de teléfono celular y canal de WhatsApp.</li>
                <li>Dirección física de entrega para despachos en la ciudad de Bogotá D.C.</li>
                <li>Información de tickets de orden de servicio técnico e historial de compras.</li>
              </ul>
            </section>

            {/* 4. Finalidades */}
            <section>
              <h2 className="font-display text-lg font-semibold text-ink mb-3">
                4. Finalidades del Tratamiento de Datos
              </h2>
              <p>
                Los datos personales proporcionados voluntariamente por el titular serán procesados con las siguientes finalidades:
              </p>
              <ul className="list-disc pl-6 mt-2 space-y-1.5 text-ink/75">
                <li>Procesar, facturar y despachar los productos adquiridos en la tienda virtual.</li>
                <li>Coordinar entregas a domicilio en Bogotá D.C. y retiradas en el local comercial de Villa Luz.</li>
                <li>Gestionar y hacer seguimiento al estado de las órdenes de servicio técnico y reparaciones.</li>
                <li>Enviar notificaciones transaccionales, recibos digitales y facturas de compra en formato PDF.</li>
                <li>Atender consultas, PQRS, solicitudes de garantía y soporte técnico personalizado vía WhatsApp o correo electrónico.</li>
                <li>Cumplir con las obligaciones contables, tributarias y legales vigentes ante las autoridades colombianas.</li>
              </ul>
            </section>

            {/* 5. Derechos ARCO */}
            <section>
              <h2 className="font-display text-lg font-semibold text-ink mb-3">
                5. Derechos de los Titulares (Derechos ARCO)
              </h2>
              <p>
                De conformidad con el Artículo 8 de la Ley 1581 de 2012, el titular de los datos personales tiene derecho a:
              </p>
              <ul className="list-disc pl-6 mt-2 space-y-1.5 text-ink/75">
                <li>Conocer, actualizar y rectificar sus datos personales frente a COMPUTADORA EXPRESS.</li>
                <li>Solicitar prueba de la autorización otorgada para el tratamiento de sus datos.</li>
                <li>Ser informado previa solicitud sobre el uso que se le ha dado a sus datos personales.</li>
                <li>Revocar la autorización o solicitar la supresión de sus datos cuando no se respeten los principios constitucionales.</li>
                <li>Acceder en forma gratuita a sus datos personales que hayan sido objeto de tratamiento.</li>
              </ul>
            </section>

            {/* 6. Procedimientos */}
            <section>
              <h2 className="font-display text-lg font-semibold text-ink mb-3">
                6. Procedimiento para Ejercer los Derechos ARCO
              </h2>
              <p>
                Para ejercer sus derechos de consulta, actualización o rectificación, el titular puede enviar una comunicación escrita manifestando su solicitud al correo electrónico <strong>jjimmyroncancio@gmail.com</strong> o mediante mensaje directo al WhatsApp de atención al cliente <strong>+57 313 250 6003</strong>. La solicitud será atendida en un plazo máximo de diez (10) días hábiles conforme a la ley.
              </p>
            </section>

            {/* 7. Vigencia */}
            <section className="border-t border-mist pt-6 text-xs text-ink/60 font-mono">
              <p>
                La presente política rige a partir de su publicación en el dominio oficial <strong>lacomputadoraexpress.shop</strong>.
              </p>
            </section>
          </div>
        </div>
      </main>

      <Footer />
      <WhatsAppButton />
    </div>
  );
}
