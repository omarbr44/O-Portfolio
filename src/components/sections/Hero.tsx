/**
 * @module src/components/sections/Hero
 * @purpose Renders the full-bleed asymmetric cyber-noir hero with dual-tier video, localized lockup shadow, and Readex Pro Arabic lockup.
 * @deps @/src/components/sections/HeroVideo, @/src/components/primitives/Container, @/src/components/motion/MaskedHeading, @/src/components/primitives/Button, @/src/content/site
 * @invariants Server Component; keep strict z-index layering and asymmetric RTL bottom-start anchoring.
 */
import { MaskedHeading } from "@/src/components/motion/MaskedHeading";
import { Button } from "@/src/components/primitives/Button";
import { Container } from "@/src/components/primitives/Container";
import { HeroVideo } from "@/src/components/sections/HeroVideo";
import { SITE_CONTENT } from "@/src/content/site";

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
        <Container className="flex flex-col items-start text-start pb-[10dvh] md:pb-[12dvh]">
          <p className="text-xs font-light text-white/65 tracking-normal mb-3">
            {SITE_CONTENT.hero.eyebrow}
          </p>

          <MaskedHeading
            lines={SITE_CONTENT.hero.headlineLines}
            as="h1"
            className="font-semibold text-[clamp(2.2rem,4.6vw,4rem)] leading-[1.24] text-white [text-shadow:0_4px_24px_rgba(0,0,0,0.65)]"
          />

          <Button
            variant="ghost"
            href={SITE_CONTENT.hero.ctaHref}
            className="mt-7 w-full max-w-[260px] sm:w-auto"
          >
            {SITE_CONTENT.hero.ctaLabel}
          </Button>
        </Container>
      </div>
    </section>
  );
}
