import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Problema from "@/components/Problema";
import Metricas from "@/components/Metricas";
import Soluciones from "@/components/Soluciones";
import FlujoOperacion from "@/components/FlujoOperacion";
import AntesDespues from "@/components/AntesDespues";
import Proceso from "@/components/Proceso";
import Testimonio from "@/components/Testimonio";
import Credibilidad from "@/components/Credibilidad";
import Faq from "@/components/Faq";
import Contacto from "@/components/Contacto";
import Footer from "@/components/Footer";
import ChatWidget from "@/components/ChatWidget";

export default function Home() {
  return (
    <main className="relative">
      <Navbar />
      <Hero />
      <Problema />
      <Metricas />
      <Soluciones />
      <FlujoOperacion />
      <AntesDespues />
      <Proceso />
      <Testimonio />
      <Credibilidad />
      <Faq />
      <Contacto />
      <Footer />
      <ChatWidget />
    </main>
  );
}
