"use client";

/**
 * @module src/components/layout/Header
 * @purpose Renders the fixed 3-point RTL floating header and manages the navigation overlay state.
 * @deps react, next/link, @phosphor-icons/react, @/src/components/primitives/Container, @/src/components/layout/NavOverlay, @/src/content/site
 * @invariants Keep transparent backdrop and strict 3-column grid so center wordmark stays dead-center.
 */
import { useCallback, useState } from "react";
import Link from "next/link";
import { EnvelopeSimple } from "@phosphor-icons/react";
import { NavOverlay } from "@/src/components/layout/NavOverlay";
import { Container } from "@/src/components/primitives/Container";
import { SITE_CONTENT } from "@/src/content/site";

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleClose = useCallback(() => {
    setIsMenuOpen(false);
  }, []);

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-40 pt-[max(1.25rem,env(safe-area-inset-top))] pb-4 md:py-6">
        <Container>
          <div className="grid grid-cols-3 items-center">
            <div className="justify-self-start">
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
                className="min-w-11 min-h-11 inline-flex items-center justify-start text-white focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#07080A]"
              >
                <span className="flex flex-col justify-center gap-[6px]">
                  <span
                    className={`block h-[1.5px] w-6 bg-white transition-transform duration-300 ${
                      isMenuOpen ? "translate-y-[3.75px] rotate-45" : ""
                    }`}
                  />
                  <span
                    className={`block h-[1.5px] w-6 bg-white transition-transform duration-300 ${
                      isMenuOpen ? "-translate-y-[3.75px] -rotate-45" : ""
                    }`}
                  />
                </span>
              </button>
            </div>

            <Link
              href="/"
              className="justify-self-center font-light text-lg md:text-xl leading-none text-white/95 tracking-normal [text-shadow:0_2px_18px_rgba(0,0,0,0.95)] transition-opacity duration-300 hover:opacity-75 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white focus-visible:ring-offset-4 focus-visible:ring-offset-[#07080A]"
            >
              {SITE_CONTENT.brand}
            </Link>

            <div className="justify-self-end">
              <a
                href="#contact"
                aria-label={SITE_CONTENT.uiLabels.contactTrigger}
                className="min-w-11 min-h-11 inline-flex items-center justify-end text-white transition-opacity duration-300 hover:opacity-75 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#07080A]"
              >
                <EnvelopeSimple size={22} weight="thin" aria-hidden="true" />
              </a>
            </div>
          </div>
        </Container>
      </header>

      <NavOverlay isOpen={isMenuOpen} onClose={handleClose} />
    </>
  );
}
