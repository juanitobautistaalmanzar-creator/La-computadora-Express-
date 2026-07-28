import { motion } from "motion/react";
import { MessageCircle } from "lucide-react";
import { whatsappLink } from "../lib/whatsapp";

export default function WhatsAppButton() {
  return (
    <motion.a
      href={whatsappLink("Hola, quiero más información")}
      target="_blank"
      rel="noreferrer"
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4, delay: 1 }}
      whileHover={{ scale: 1.06 }}
      className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-whatsapp text-white shadow-[0_10px_30px_-8px_rgba(37,211,102,0.6)]"
      aria-label="Escríbenos por WhatsApp"
    >
      <MessageCircle size={26} strokeWidth={2} fill="currentColor" className="text-white" />
    </motion.a>
  );
}
