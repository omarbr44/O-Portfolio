import { Header } from "@/src/components/layout/Header";
import { Hero } from "@/src/components/sections/Hero";

export default function HomePage() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        {/* Temporary placeholder section to verify scroll, header persistence, and offscreen video pausing. */}
        <section id="work" className="min-h-[60vh] bg-[#07080A]" />
      </main>
    </>
  );
}
