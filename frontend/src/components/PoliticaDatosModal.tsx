import { X, ShieldCheck, FileText, Building2, Mail, Phone, MapPin } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface PoliticaDatosModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function PoliticaDatosModal({ isOpen, onClose }: PoliticaDatosModalProps) {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 overflow-y-auto bg-ink/60 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          className="relative w-full max-w-2xl max-h-[85vh] flex flex-col rounded-3xl border border-mist bg-white shadow-2xl overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-mist bg-paper/60 px-6 py-4">
            <div className="flex items-center gap-2.5">
              <ShieldCheck size={22} className="text-signal" />
              <div>
                <h3 className="font-display text-base font-bold text-ink">
                  Política de Tratamiento de Datos Personales
                </h3>
                <p className="font-mono text-[10px] uppercase tracking-wider text-ink/50">
                  Cumplimiento Ley 1581 de 2012 — Colombia
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-full p-1.5 text-ink/40 transition-colors hover:bg-mist hover:text-ink cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>

          {/* Body content */}
          <div className="flex-1 overflow-y-auto p-6 space-y-5 text-xs text-ink/80 leading-relaxed font-sans">
            <div className="rounded-2xl border border-signal/20 bg-signal/5 p-4 space-y-2">
              <h4 className="font-semibold text-ink flex items-center gap-1.5 text-sm">
                <Building2 size={16} className="text-signal" />
                1. Identificación del Responsable del Tratamiento
              </h4>
              <p>
                <strong>Razon Social / Establecimiento:</strong> COMPUTADORA EXPRESS
              </p>
              <p>
                <strong>Representante Legal:</strong> Jimmy Roncancio
              </p>
              <p className="flex items-center gap-1.5">
                <MapPin size={13} className="text-signal shrink-0" />
                <strong>Dirección Física:</strong> Cr 77a No. 66-39, Barrio Villa Luz, Bogotá D.C., Colombia.
              </p>
              <p className="flex items-center gap-1.5">
                <Mail size={13} className="text-signal shrink-0" />
                <strong>Correo Electrónico:</strong> jjimmyroncancio@gmail.com
              </p>
              <p className="flex items-center gap-1.5">
                <Phone size={13} className="text-signal shrink-0" />
                <strong>Teléfono / WhatsApp:</strong> +57 313 250 6003
              </p>
            </div>

            <div>
              <h4 className="font-semibold text-ink text-sm mb-1.5 flex items-center gap-1.5">
                <FileText size={15} className="text-signal" />
                2. Marco Legal y Marco Normativo
              </h4>
              <p>
                La presente política se rige bajo los lineamientos del <strong>Artículo 15 de la Constitución Política de Colombia</strong>, la <strong>Ley Estatutaria 1581 de 2012</strong>, el <strong>Decreto 1377 de 2013</strong> y demás normas concordantes que regulan el derecho de Habeas Data para la recolección, almacenamiento, uso, circulación y supresión de datos personales en el territorio colombiano.
              </p>
            </div>

            <div>
              <h4 className="font-semibold text-ink text-sm mb-1.5">
                3. Datos Personales Recolectados
              </h4>
              <p>
                COMPUTADORA EXPRESS recolecta datos personales indispensables para la prestación de sus servicios comerciales y técnicos. Los datos recolectados incluyen:
              </p>
              <ul className="list-disc pl-5 mt-1 space-y-1 text-ink/75">
                <li>Nombres y apellidos completos.</li>
                <li>Correo electrónico.</li>
                <li>Número de teléfono celular / WhatsApp de contacto.</li>
                <li>Dirección física de entrega para despachos en Bogotá D.C.</li>
                <li>Información de ordenes de servicio técnico e historial de compras.</li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-ink text-sm mb-1.5">
                4. Finalidades del Tratamiento de Datos
              </h4>
              <p>
                Los datos personales proporcionados voluntariamente por el usuario serán utilizados con las siguientes finalidades comerciales y legales:
              </p>
              <ul className="list-disc pl-5 mt-1 space-y-1 text-ink/75">
                <li>Procesar, facturar y despachar los productos adquiridos en la tienda virtual.</li>
                <li>Coordinar entregas a domicilio en Bogotá D.C. y retiradas en el local comercial de Villa Luz.</li>
                <li>Gestionar y hacer seguimiento al estado de las órdenes de servicio técnico y reparaciones.</li>
                <li>Enviar notificaciones transaccionales, recibos digitales y facturas de compra en formato PDF.</li>
                <li>Atender consultas, PQRS, solicitudes de garantía y soporte técnico personalizado vía WhatsApp o correo.</li>
                <li>Cumplir con las obligaciones contables, tributarias y legales vigentes ante las autoridades colombianas.</li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-ink text-sm mb-1.5">
                5. Derechos de los Titulares (Derechos ARCO)
              </h4>
              <p>
                De conformidad con el Artículo 8 de la Ley 1581 de 2012, el titular de los datos personales tiene derecho a:
              </p>
              <ul className="list-disc pl-5 mt-1 space-y-1 text-ink/75">
                <li>Conocer, actualizar y rectificar sus datos personales frente a COMPUTADORA EXPRESS.</li>
                <li>Solicitar prueba de la autorización otorgada para el tratamiento de sus datos.</li>
                <li>Ser informado previa solicitud sobre el uso que se le ha dado a sus datos personales.</li>
                <li>Revocar la autorización o solicitar la supresión de sus datos cuando no se respeten los principios constitucionales.</li>
                <li>Acceder en forma gratuita a sus datos personales que hayan sido objeto de tratamiento.</li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-ink text-sm mb-1.5">
                6. Procedimiento para Ejercer los Derechos ARCO
              </h4>
              <p>
                Para ejercer sus derechos de consulta, actualización o rectificación, el titular puede enviar una comunicación escrita manifestando su solicitud al correo electrónico <strong>jjimmyroncancio@gmail.com</strong> o mediante mensaje directo al WhatsApp de atención al cliente <strong>+57 313 250 6003</strong>. La solicitud será atendida en un plazo máximo de diez (10) días hábiles conforme a la ley.
              </p>
            </div>

            <div>
              <h4 className="font-semibold text-ink text-sm mb-1.5">
                7. Vigencia de la Política
              </h4>
              <p>
                La presente política rige a partir de su publicación y las bases de datos tendrán una vigencia equivalente al tiempo en que se mantengan las relaciones comerciales y contractuales con el cliente o durante el término exigido por la ley.
              </p>
            </div>
          </div>

          {/* Footer */}
          <div className="border-t border-mist bg-paper/60 px-6 py-4 flex items-center justify-between">
            <span className="text-[11px] text-ink/50 font-mono">Última actualización: Agosto 2026</span>
            <button
              type="button"
              onClick={onClose}
              className="rounded-full bg-ink px-6 py-2 text-xs font-semibold text-paper transition-opacity hover:opacity-90 cursor-pointer"
            >
              Entendido y Cerrar
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
