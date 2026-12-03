"use client";

/**
 * @module src/components/sections/HeroLockup
 * @purpose Renders the staggered Arabic hero copy lockup and left-edge social rail synchronized with IntroContext Beat 3.
 * @deps @/src/components/providers/IntroContext, @/src/components/motion/MaskedHeading, @/src/components/primitives/Button, @/src/components/primitives/SocialRail, @/src/content/site, @/src/lib/cn
 * @invariants Keep compositor-only transitions; never hardcode Arabic copy.
 */
import { MaskedHeading } from "@/src/components/motion/MaskedHeading";
import { Button } from "@/src/components/primitives/Button";
import { SocialRail } from "@/src/components/primitives/SocialRail";
import { hasReachedPhase, useIntro } from "@/src/components/providers/IntroContext";
import { SITE_CONTENT } from "@/src/content/site";
import { cn } from "@/src/lib/cn";

export function HeroLockup() {
  const { phase } = useIntro();
  const isCopyVisible = hasReachedPhase(phase, "copy");

  return (
    <div className="flex flex-col items-start text-start">
      <p
        className={cn(
          "text-xs font-light text-white/65 tracking-normal mb-3 transition-[transform,opacity] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]",
          isCopyVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2.5"
        )}
      >
        {SITE_CONTENT.hero.eyebrow}
      </p>

      <MaskedHeading
        lines={SITE_CONTENT.hero.headlineLines}
        as="h1"
        delay={0.08}
        play={isCopyVisible}
        className="font-semibold text-[clamp(2.2rem,4.6vw,4rem)] leading-[1.24] text-white [text-shadow:0_4px_24px_rgba(0,0,0,0.65)]"
      />

      <div
        className={cn(
          "mt-7 w-full max-w-[260px] sm:w-auto transition-[transform,opacity] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]",
          isCopyVisible
            ? "opacity-100 translate-y-0 delay-[380ms]"
            : "opacity-0 translate-y-2.5 pointer-events-none"
        )}
      >
        <Button
          variant="editorial-wipe"
          href={SITE_CONTENT.hero.ctaHref}
          className="w-full sm:w-auto"
        >
          {SITE_CONTENT.hero.ctaLabel}
        </Button>
      </div>
    </div>
  );
}

export function HeroSocialRail() {
  const { phase } = useIntro();
  const isCopyVisible = hasReachedPhase(phase, "copy");

  return (
    <div
      className={cn(
        "hidden md:flex transition-[transform,opacity] duration-500 ease-out",
        isCopyVisible
          ? "opacity-100 translate-y-0 delay-[420ms]"
          : "opacity-0 translate-y-2.5 pointer-events-none"
      )}
    >
      <SocialRail orientation="vertical" />
    </div>
  );
}
