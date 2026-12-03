/**
 * @module src/components/sections/Hero
 * @purpose Renders the full-bleed asymmetric cyber-noir hero with dual-tier video, localized lockup shadow, Arabic lockup, and left social rail.
 * @deps @/src/components/sections/HeroVideo, @/src/components/primitives/Container, @/src/components/sections/HeroLockup
 * @invariants Server Component; keep strict z-index layering and bottom-baseline alignment.
 */
import { Container } from "@/src/components/primitives/Container";
import { HeroLockup, HeroSocialRail } from "@/src/components/sections/HeroLockup";
import { HeroVideo } from "@/src/components/sections/HeroVideo";

export function Hero() {
  return (
    <section className="relative h-dvh min-h-[600px] w-full overflow-hidden bg-[#07080A] flex items-end justify-start">
      <HeroVideo />

      <div aria-hidden="true" className="absolute inset-0 z-10 pointer-events-none">
        <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#07080A]/45 to-transparent" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_48%_55%_at_82%_78%,rgba(7,8,10,0.72)_0%,rgba(7,8,10,0)_100%)]" />
        <div className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[#07080A] to-transparent" />
      </div>

      <div className="relative z-20 w-full">
        <Container className="flex items-end justify-between w-full pb-[10dvh] md:pb-[12dvh]">
          <HeroLockup />
          <HeroSocialRail />
        </Container>
      </div>
    </section>
  );
}
