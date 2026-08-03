import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Servicios from "./components/Servicios";
import Productos from "./components/Productos";
import Nosotros from "./components/Nosotros";
import Testimonios from "./components/Testimonios";
import Contacto from "./components/Contacto";
import Footer from "./components/Footer";
import WhatsAppButton from "./components/WhatsAppButton";
import Login from "./components/admin/Login";
import Registro from "./components/admin/Registro";
import Dashboard from "./components/admin/Dashboard";
import OlvidePassword from "./components/admin/OlvidePassword";
import RestablecerPassword from "./components/admin/RestablecerPassword";
import CartSidebar from "./components/CartSidebar";

function LandingPage() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <Servicios />
        <Productos />
        <Nosotros />
        <Testimonios />
        <Contacto />
      </main>
      <Footer />
      <WhatsAppButton />
    </>
  );
}

function App() {
  return (
    <div className="min-h-screen bg-paper selection:bg-spark/40 selection:text-ink">
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Registro />} />
        <Route path="/admin/dashboard" element={<Dashboard />} />
        <Route path="/olvide-password" element={<OlvidePassword />} />
        <Route path="/restablecer-password" element={<RestablecerPassword />} />
      </Routes>
      <CartSidebar />
    </div>
  );
}

export default App;
