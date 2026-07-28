import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Servicios from "./components/Servicios";
import Productos from "./components/Productos";
import Nosotros from "./components/Nosotros";
import Testimonios from "./components/Testimonios";
import Contacto from "./components/Contacto";
import Footer from "./components/Footer";
import WhatsAppButton from "./components/WhatsAppButton";

function App() {
  return (
    <div className="min-h-screen bg-paper selection:bg-spark/40 selection:text-ink">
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
    </div>
  );
}

export default App;
