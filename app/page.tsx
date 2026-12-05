import { Header } from "@/src/components/layout/Header";
import { Hero } from "@/src/components/sections/Hero";
import { SelectedWork } from "@/src/components/sections/SelectedWork";

export default function HomePage() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <SelectedWork />
      </main>
    </>
  );
}
