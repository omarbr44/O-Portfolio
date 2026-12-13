import { Header } from "@/src/components/layout/Header";
import { ShowreelSection } from "@/src/components/ShowreelSection";
import { Contact } from "@/src/components/sections/Contact";
import { Hero } from "@/src/components/sections/Hero";
import { SelectedWork } from "@/src/components/sections/SelectedWork";

export default function HomePage() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <SelectedWork />
        <ShowreelSection />
        <Contact />
      </main>
    </>
  );
}
