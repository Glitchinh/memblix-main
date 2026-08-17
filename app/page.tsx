import Nav from "@/components/sections/Nav";
import Hero from "@/components/sections/Hero";
import Ticker from "@/components/sections/Ticker";
import Manifesto from "@/components/sections/Manifesto";
import VelocityBand from "@/components/sections/VelocityBand";
import StackCards from "@/components/sections/StackCards";
import Holographic from "@/components/sections/Holographic";
import XRay from "@/components/sections/XRay";
import HorizontalWork from "@/components/sections/HorizontalWork";
import Bento from "@/components/sections/Bento";
import Process from "@/components/sections/Process";
import InteractiveGrid from "@/components/sections/InteractiveGrid";
import Testimonials from "@/components/sections/Testimonials";
import CTA from "@/components/sections/CTA";
import Footer from "@/components/sections/Footer";

export default function Home() {
  return (
    <>
      <Nav />
      <main id="main" className="relative">
        <Hero />
        <Ticker />
        <Manifesto />
        <VelocityBand />
        <StackCards />
        <Holographic />
        <XRay />
        <HorizontalWork />
        <Bento />
        <Process />
        <InteractiveGrid />
        <Testimonials />
        <CTA />
      </main>
      <Footer />
    </>
  );
}
