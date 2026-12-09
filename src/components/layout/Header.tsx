"use client";

/**
 * @module src/components/layout/Header
 * @purpose Renders the fixed 3-point RTL floating header with the BrandLogo monogram synchronized with the intro reveal phases.
 * @deps react, @phosphor-icons/react, lenis/react, @/src/components/primitives/Container, @/src/components/layout/NavOverlay, @/src/components/providers/IntroContext, @/src/components/ui/BrandLogo, @/src/content/site, @/src/lib/cn
 * @invariants Keep mix-blend-difference backdrop and strict 3-column grid; preserve headerWordmarkRef for IntroContext.
 */
import { type MouseEvent, useCallback, useState } from "react";
import { EnvelopeSimple } from "@phosphor-icons/react";
import { useLenis } from "lenis/react";
import { NavOverlay } from "@/src/components/layout/NavOverlay";
import { Container } from "@/src/components/primitives/Container";
import { hasReachedPhase, useIntro } from "@/src/components/providers/IntroContext";
import { BrandLogo } from "@/src/components/ui/BrandLogo";
import { SITE_CONTENT } from "@/src/content/site";
import { cn } from "@/src/lib/cn";

const LENIS_SCROLL_DURATION = 1.35;
const LENIS_SCROLL_EASING = (t: number) =>
  Math.min(1, 1.001 - Math.pow(2, -10 * t));

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { phase, headerWordmarkRef } = useIntro();
  const lenis = useLenis();

  const isWordmarkVisible = hasReachedPhase(phase, "black");
  const areSideButtonsVisible = hasReachedPhase(phase, "copy");

  const handleClose = useCallback(() => {
    setIsMenuOpen(false);
  }, []);

  const handleLogoClick = useCallback(() => {
    setIsMenuOpen(false);
    if (lenis) {
      lenis.start();
      lenis.scrollTo(0, {
        duration: LENIS_SCROLL_DURATION,
        easing: LENIS_SCROLL_EASING,
      });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [lenis]);

  const handleContactClick = useCallback(
    (event: MouseEvent<HTMLAnchorElement>) => {
      setIsMenuOpen(false);
      if (lenis) {
        event.preventDefault();
        lenis.start();
        lenis.scrollTo("#contact", {
          duration: LENIS_SCROLL_DURATION,
          easing: LENIS_SCROLL_EASING,
        });
      }
    },
    [lenis]
  );

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-[80] mix-blend-difference pt-[max(1.25rem,env(safe-area-inset-top))] pb-4 md:py-6">
        <Container>
          <div className="grid grid-cols-3 items-center">
            <div
              className={cn(
                "justify-self-start transition-[transform,opacity] duration-500 ease-out",
                areSideButtonsVisible
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 -translate-y-1.5 pointer-events-none"
              )}
            >
              <button
                type="button"
                aria-label={
                  isMenuOpen
                    ? SITE_CONTENT.uiLabels.closeMenu
                    : SITE_CONTENT.uiLabels.openMenu
                }
                aria-expanded={isMenuOpen}
                aria-controls="site-nav-overlay"
                onClick={() => setIsMenuOpen((prev) => !prev)}
                className="group min-w-11 min-h-11 inline-flex items-center justify-start text-white cursor-pointer transition-opacity duration-300 hover:opacity-75 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#07080A]"
              >
                <span className="flex flex-col justify-center gap-[6px]">
                  <span
                    className={`block h-[2px] w-6 bg-white transition-transform duration-300 ${
                      isMenuOpen
                        ? "translate-y-1 rotate-45"
                        : "group-hover:-translate-y-0.5"
                    }`}
                  />
                  <span
                    className={`block h-[2px] w-6 bg-white transition-transform duration-300 ${
                      isMenuOpen
                        ? "-translate-y-1 -rotate-45"
                        : "group-hover:translate-y-0.5"
                    }`}
                  />
                </span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleLogoClick}
              aria-label={SITE_CONTENT.uiLabels.backToTopLogo}
              className={cn(
                "justify-self-center inline-flex items-center justify-center min-w-11 min-h-11 text-white cursor-pointer transition-opacity duration-300 hover:opacity-75 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white focus-visible:ring-offset-4 focus-visible:ring-offset-[#07080A]",
                isWordmarkVisible
                  ? "opacity-100"
                  : "opacity-0 pointer-events-none"
              )}
            >
              <span
                ref={headerWordmarkRef}
                className="inline-flex items-center justify-center"
              >
                <BrandLogo className="h-8 sm:h-9 w-auto" />
              </span>
            </button>

            <div
              className={cn(
                "justify-self-end transition-[transform,opacity] duration-500 ease-out",
                areSideButtonsVisible
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 -translate-y-1.5 pointer-events-none"
              )}
            >
              <a
                href="#contact"
                onClick={handleContactClick}
                aria-label={SITE_CONTENT.uiLabels.contactTrigger}
                className="min-w-11 min-h-11 inline-flex items-center justify-end text-white/70 hover:text-white hover:-translate-y-0.5 transition-[color,transform] duration-300 motion-reduce:transition-colors motion-reduce:hover:translate-y-0 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#07080A]"
              >
                <EnvelopeSimple size={20} weight="fill" aria-hidden="true" />
              </a>
            </div>
          </div>
        </Container>
      </header>

      <NavOverlay isOpen={isMenuOpen} onClose={handleClose} />
    </>
  );
}
