"use client";

/**
 * @module src/components/sections/Contact
 * @purpose Renders the elevated matte graphite #contact stage with neutral studio sheen, dock CTAs, GSAP entrance reveal, and bottom carved bay colophon.
 * @deps react, @gsap/react, @phosphor-icons/react, lenis/react, @/src/content/contact, @/src/lib/cn, @/src/lib/gsap
 * @invariants Never apply letter-spacing to Arabic copy; use logical RTL utilities except centered overlays and SVG corner fillets; animate compositor properties only.
 */
import { useEffect, useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import {
  ArrowUp,
  ArrowUpLeft,
  Check,
  Copy,
  WhatsappLogo,
} from "@phosphor-icons/react";
import { useLenis } from "lenis/react";
import { CONTACT_CONTENT } from "@/src/content/contact";
import { cn } from "@/src/lib/cn";
import { gsap } from "@/src/lib/gsap";

const MATTE_GRAIN_BACKGROUND =
  "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E\")";

export function Contact() {
  const lenis = useLenis();
  const sectionRef = useRef<HTMLElement | null>(null);
  const headlineRef = useRef<HTMLHeadingElement | null>(null);
  const whatsappWrapRef = useRef<HTMLDivElement | null>(null);
  const emailWrapRef = useRef<HTMLDivElement | null>(null);
  const copyTimeoutRef = useRef<number | null>(null);

  const [isEmailCopied, setIsEmailCopied] = useState(false);

  const whatsappUrl = `https://wa.me/${CONTACT_CONTENT.whatsappNumber}?text=${encodeURIComponent(
    CONTACT_CONTENT.whatsappPrefill
  )}`;

  useEffect(() => {
    return () => {
      if (copyTimeoutRef.current !== null) {
        window.clearTimeout(copyTimeoutRef.current);
      }
    };
  }, []);

  useGSAP(
    () => {
      const sectionEl = sectionRef.current;
      const headlineEl = headlineRef.current;
      const buttons = [whatsappWrapRef.current, emailWrapRef.current].filter(
        Boolean
      );

      if (!sectionEl || !headlineEl || buttons.length === 0) return;

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set(headlineEl, { yPercent: 0 });
        gsap.set(buttons, { y: 0, opacity: 1 });
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.set(headlineEl, { yPercent: 110 });
        gsap.set(buttons, { y: 20, opacity: 0 });

        const entranceTl = gsap.timeline({
          scrollTrigger: {
            trigger: sectionEl,
            start: "top 72%",
            once: true,
          },
        });

        entranceTl
          .to(
            headlineEl,
            {
              yPercent: 0,
              duration: 0.8,
              ease: "power4.out",
            },
            0
          )
          .to(
            buttons,
            {
              y: 0,
              opacity: 1,
              stagger: 0.08,
              duration: 0.65,
              ease: "power3.out",
            },
            0.18
          );
      });

      return () => mm.revert();
    },
    { scope: sectionRef, dependencies: [] }
  );

  const handleCopyEmail = async () => {
    const email = CONTACT_CONTENT.emailAddress;
    let copied = false;

    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(email);
        copied = true;
      } catch {
        copied = false;
      }
    }

    if (!copied && typeof document !== "undefined") {
      try {
        const textarea = document.createElement("textarea");
        textarea.value = email;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        copied = document.execCommand("copy");
        document.body.removeChild(textarea);
      } catch {
        copied = false;
      }
    }

    if (copied) {
      setIsEmailCopied(true);
      if (copyTimeoutRef.current !== null) {
        window.clearTimeout(copyTimeoutRef.current);
      }
      copyTimeoutRef.current = window.setTimeout(() => {
        setIsEmailCopied(false);
        copyTimeoutRef.current = null;
      }, 2200);
    }
  };

  const handleBackToTop = () => {
    if (lenis) {
      lenis.scrollTo(0);
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <section
      id="contact"
      ref={sectionRef}
      aria-label={CONTACT_CONTENT.sectionLabel}
      className="relative w-full bg-[#07080A] p-2 sm:p-3 md:p-4"
    >
      <div className="relative min-h-[62svh] sm:min-h-[74svh] md:min-h-[84svh] w-full overflow-hidden rounded-[22px] sm:rounded-[28px] md:rounded-[34px] bg-[#101216] text-[#F5F3EE] ring-1 ring-inset ring-white/[0.09] flex flex-col items-center justify-center px-5 sm:px-8 pt-16 pb-24 sm:pt-24 sm:pb-28">
        {/* Monochrome Studio Sheen, Specular Top Hairline & Anti-Banding Film Grain */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(68%_52%_at_50%_0%,rgba(255,255,255,0.055)_0%,transparent_100%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-10 sm:inset-x-20 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.025] mix-blend-overlay bg-repeat"
          style={{ backgroundImage: MATTE_GRAIN_BACKGROUND }}
        />

        {/* Centerpiece — Monumental Headline & 2 Concentric Dock Buttons */}
        <div className="relative z-10 flex w-full max-w-4xl flex-col items-center text-center">
          <div className="overflow-hidden pt-2 pb-4 sm:py-3">
            <h2
              ref={headlineRef}
              className="text-[clamp(2.75rem,9.5vw,6.75rem)] font-bold leading-[1.22] sm:leading-[1.12] tracking-normal text-[#F5F3EE] will-change-transform"
            >
              {CONTACT_CONTENT.headline}
            </h2>
          </div>

          <div className="mt-10 sm:mt-12 flex w-full max-w-[300px] sm:max-w-none flex-col sm:flex-row items-center justify-center gap-3.5 sm:gap-4">
            {/* Button 1 — Primary WhatsApp */}
            <div
              ref={whatsappWrapRef}
              className="w-full sm:w-auto will-change-[transform,opacity]"
            >
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative inline-flex w-full sm:w-auto sm:min-w-[240px] items-center justify-between gap-6 overflow-hidden rounded-[18px] bg-[#F5F3EE] ps-6 pe-2 py-2 text-[#07080A] transition-transform duration-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5F3EE] focus-visible:ring-offset-2 focus-visible:ring-offset-[#101216]"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute start-auto end-2 top-1/2 -translate-y-1/2 h-11 w-11 rounded-full bg-[#124D3A] scale-0 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[14]"
                />

                <span className="relative z-10 text-base sm:text-lg font-medium tracking-normal transition-colors duration-300 group-hover:text-[#F5F3EE]">
                  {CONTACT_CONTENT.whatsappLabel}
                </span>

                <span
                  aria-hidden="true"
                  className="relative z-10 flex h-11 w-11 sm:h-12 sm:w-12 shrink-0 items-center justify-center overflow-hidden rounded-[12px] bg-[#07080A] text-[#F5F3EE]"
                >
                  <WhatsappLogo
                    size={22}
                    weight="bold"
                    className="absolute transition-all duration-300 ease-out group-hover:-translate-x-10 group-hover:-translate-y-10 group-hover:opacity-0"
                  />
                  <ArrowUpLeft
                    size={20}
                    weight="bold"
                    className="absolute translate-x-10 translate-y-10 opacity-0 transition-all duration-300 ease-out group-hover:translate-x-0 group-hover:translate-y-0 group-hover:opacity-100"
                  />
                </span>
              </a>
            </div>

            {/* Button 2 — Secondary Copy Email */}
            <div
              ref={emailWrapRef}
              className="w-full sm:w-auto will-change-[transform,opacity]"
            >
              <button
                type="button"
                onClick={handleCopyEmail}
                aria-live="polite"
                className="group relative inline-flex w-full sm:w-auto sm:min-w-[240px] items-center justify-between gap-6 overflow-hidden rounded-[18px] border border-white/[0.14] bg-white/[0.05] ps-6 pe-2 py-2 text-[#F5F3EE] transition-[transform,color] duration-300 hover:text-[#07080A] active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5F3EE] focus-visible:ring-offset-2 focus-visible:ring-offset-[#101216]"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute start-auto end-2 top-1/2 -translate-y-1/2 h-11 w-11 rounded-full bg-[#F5F3EE] scale-0 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[14]"
                />

                <span className="relative z-10 text-base sm:text-lg font-medium tracking-normal">
                  {isEmailCopied
                    ? CONTACT_CONTENT.emailCopiedLabel
                    : CONTACT_CONTENT.emailLabel}
                </span>

                <span
                  aria-hidden="true"
                  className={cn(
                    "relative z-10 flex h-11 w-11 sm:h-12 sm:w-12 shrink-0 items-center justify-center overflow-hidden rounded-[12px] transition-colors duration-300",
                    isEmailCopied
                      ? "bg-[#124D3A] text-[#F5F3EE] group-hover:bg-[#07080A] group-hover:text-[#F5F3EE]"
                      : "bg-white/[0.09] text-[#F5F3EE] group-hover:bg-[#07080A] group-hover:text-[#F5F3EE]"
                  )}
                >
                  {isEmailCopied ? (
                    <Check size={20} weight="bold" className="absolute" />
                  ) : (
                    <Copy size={20} weight="bold" className="absolute" />
                  )}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Bottom-Center Carved Bay Colophon */}
        <footer className="absolute bottom-0 left-1/2 -translate-x-1/2 z-20 rounded-t-[20px] sm:rounded-t-[24px] bg-[#07080A]">
          {/* Physical left/right anchors match the SVG arc's fixed coordinate direction. */}
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 right-[calc(100%-1px)] w-6 h-6 text-[#07080A]"
          >
            <path
              d="M 0 24 L 24 24 L 24 0 A 24 24 0 0 1 0 24 Z"
              fill="currentColor"
            />
          </svg>
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-[calc(100%-1px)] -scale-x-100 w-6 h-6 text-[#07080A]"
          >
            <path
              d="M 0 24 L 24 24 L 24 0 A 24 24 0 0 1 0 24 Z"
              fill="currentColor"
            />
          </svg>

          <div className="flex items-center gap-4 sm:gap-5 px-5 sm:px-7 pt-3 pb-2.5 text-xs text-white/55 whitespace-nowrap">
            <span>{CONTACT_CONTENT.copyright}</span>
            <span aria-hidden="true" className="h-3 w-px bg-white/15" />
            <button
              type="button"
              onClick={handleBackToTop}
              className="inline-flex items-center gap-1.5 text-white/75 hover:text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/70 rounded-full px-1"
            >
              <span>{CONTACT_CONTENT.backToTopLabel}</span>
              <ArrowUp size={13} weight="bold" aria-hidden="true" />
            </button>
          </div>
        </footer>
      </div>
    </section>
  );
}
