import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import BannerHorario from "./components/BannerHorario";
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
import PoliticaDatos from "./components/PoliticaDatos";
import CartSidebar from "./components/CartSidebar";
import { useSeo } from "./hooks/useSeo";

function LandingPage() {
  useSeo({
    title: "Computadora Express — Servicio técnico y tecnología en Bogotá",
    description: "Reparación experta de celulares, computadores, portátiles, televisores e impresoras. Venta de accesorios tecnológicos de alta calidad con garantía.",
    keywords: "servicio tecnico computadores, reparar celular bogota, mantenimiento portatiles, accesorios tecnologia, computadora express",
  });

  const localBusinessSchema = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "name": "Computadora Express",
    "image": "https://computadoraexpress.com/favicon.svg",
    "@id": "https://computadoraexpress.com/#localbusiness",
    "url": "https://computadoraexpress.com",
    "telephone": "+573132506003",
    "priceRange": "$$",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "Cr 77a No.66-39 Villa Luz",
      "addressLocality": "Bogotá",
      "addressRegion": "Cundinamarca",
      "postalCode": "110221",
      "addressCountry": "CO",
    },
    "geo": {
      "@type": "GeoCoordinates",
      "latitude": 4.6781,
      "longitude": -74.1084,
    },
    "hasMap": "https://share.google/1Dj3rZ0AKiBbTEU0W",
    "openingHoursSpecification": [
      {
        "@type": "OpeningHoursSpecification",
        "dayOfWeek": [
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
          "Saturday",
        ],
        "opens": "09:00",
        "closes": "20:00",
      },
    ],
    "sameAs": [
      "https://share.google/1Dj3rZ0AKiBbTEU0W",
    ],
  };

  return (
    <>
      <script type="application/ld+json">
        {JSON.stringify(localBusinessSchema)}
      </script>
      <BannerHorario />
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
        <Route path="/politica-datos" element={<PoliticaDatos />} />
      </Routes>
      <CartSidebar />
    </div>
  );
}

export default App;
