"use client";

/**
 * @module src/components/layout/NavOverlay
 * @purpose Renders the full-screen navigation overlay with Lenis scroll locking and staggered Arabic links.
 * @deps react, motion/react, lenis/react, @/src/content/site, @/src/lib/motion-tokens
 * @invariants Use m.* inside LazyMotion strict; lock scroll when open; never apply letter-spacing to Arabic links.
 */
import { type MouseEvent, useEffect } from "react";
import { useLenis } from "lenis/react";
import { AnimatePresence, m } from "motion/react";
import { SocialRail } from "@/src/components/primitives/SocialRail";
import { SITE_CONTENT } from "@/src/content/site";
import { DURATIONS, EASE_EDITORIAL, STAGGERS } from "@/src/lib/motion-tokens";

interface NavOverlayProps {
  readonly isOpen: boolean;
  readonly onClose: () => void;
}

export function NavOverlay({ isOpen, onClose }: NavOverlayProps) {
  const lenis = useLenis();

  useEffect(() => {
    if (!isOpen) {
      lenis?.start();
      document.body.style.overflow = "";
      return;
    }

    lenis?.stop();
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      lenis?.start();
      document.body.style.overflow = "";
    };
  }, [isOpen, lenis, onClose]);

  const handleLinkClick = (
    event: MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    if (href.startsWith("#")) {
      event.preventDefault();
      onClose();
      if (lenis) {
        lenis.start();
        lenis.scrollTo(href);
      } else {
        document.querySelector(href)?.scrollIntoView({ behavior: "smooth" });
      }
      return;
    }
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <m.div
          id="site-nav-overlay"
          role="dialog"
          aria-modal="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: DURATIONS.fast, ease: EASE_EDITORIAL }}
          className="fixed inset-0 z-30 bg-[#07080A]/96 backdrop-blur-md flex flex-col justify-center items-center"
        >
          <nav aria-label={SITE_CONTENT.brand}>
            <ul className="flex flex-col items-center gap-6 sm:gap-8">
              {SITE_CONTENT.navLinks.map((link, index) => (
                <m.li
                  key={link.href}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 12 }}
                  transition={{
                    duration: DURATIONS.base,
                    ease: EASE_EDITORIAL,
                    delay: index * STAGGERS.tight,
                  }}
                >
                  <a
                    href={link.href}
                    onClick={(event) => handleLinkClick(event, link.href)}
                    className="font-sans font-medium text-4xl sm:text-5xl md:text-6xl text-white/85 hover:text-white tracking-normal transition-colors duration-300 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white focus-visible:ring-offset-4 focus-visible:ring-offset-[#07080A]"
                  >
                    {link.label}
                  </a>
                </m.li>
              ))}
            </ul>
          </nav>

          <m.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{
              duration: DURATIONS.base,
              ease: EASE_EDITORIAL,
              delay: SITE_CONTENT.navLinks.length * STAGGERS.tight,
            }}
            className="mt-12 flex flex-col items-center gap-5"
          >
            <span aria-hidden="true" className="block h-px w-12 bg-white/15" />
            <SocialRail orientation="horizontal" />
            <span className="opacity-50 text-xs tracking-normal text-white">
              {SITE_CONTENT.brand}
            </span>
          </m.div>
        </m.div>
      )}
    </AnimatePresence>
  );
}
