"use client";

/**
 * @module src/components/layout/NavOverlay
 * @purpose Renders the top-anchored architectural sheet navigation menu with reverse-curtain GSAP choreography and Lenis scroll locking.
 * @deps react, react-dom, @phosphor-icons/react, lenis/react, @/src/content/contact, @/src/content/site, @/src/lib/cn, @/src/lib/gsap
 * @invariants Never hardcode Arabic copy outside src/content/; portal scrim (z-[70]) and sheet (z-[75]) to document.body below Header (z-[80]); never apply letter-spacing to Arabic copy; animate compositor properties only.
 */
import {
  type ComponentType,
  type MouseEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import {
  ArrowUpLeft,
  GithubLogo,
  type IconProps,
  LinkedinLogo,
  WhatsappLogo,
} from "@phosphor-icons/react";
import { useLenis } from "lenis/react";
import { CONTACT_CONTENT } from "@/src/content/contact";
import { type NavTarget, SITE_CONTENT, type SocialId } from "@/src/content/site";
import { cn } from "@/src/lib/cn";
import { gsap } from "@/src/lib/gsap";

const SOCIAL_ICONS: Record<SocialId, ComponentType<IconProps>> = {
  github: GithubLogo,
  linkedin: LinkedinLogo,
  whatsapp: WhatsappLogo,
};

const CURTAIN_DURATION = 1.05;
const CURTAIN_EASE = "expo.inOut";
const LENIS_SCROLL_DURATION = 1.35;
const LENIS_SCROLL_EASING = (t: number) =>
  Math.min(1, 1.001 - Math.pow(2, -10 * t));

interface NavOverlayProps {
  readonly isOpen: boolean;
  readonly onClose: () => void;
}

function MenuSocialIcons() {
  return (
    <div className="flex items-center gap-5">
      {SITE_CONTENT.socials.map((social) => {
        const Icon = SOCIAL_ICONS[social.id];
        return (
          <a
            key={social.id}
            href={social.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={social.ariaLabel}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-white/60 transition-colors duration-200 hover:text-[#F5F3EE] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/80"
          >
            <Icon size={20} weight="bold" aria-hidden="true" />
          </a>
        );
      })}
    </div>
  );
}

export function NavOverlay({ isOpen, onClose }: NavOverlayProps) {
  const lenis = useLenis();

  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [prevIsOpen, setPrevIsOpen] = useState(isOpen);
  const [isClosing, setIsClosing] = useState(false);

  if (isOpen !== prevIsOpen) {
    setPrevIsOpen(isOpen);
    setIsClosing(!isOpen);
    if (!isOpen) {
      setHoveredIndex(null);
    }
  }

  const shouldRender = isOpen || isClosing;

  const curtainRef = useRef<HTMLDivElement | null>(null);
  const scrimRef = useRef<HTMLDivElement | null>(null);
  const linkInnerRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const secondaryRef = useRef<HTMLDivElement | null>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const hasNavigatedRef = useRef(false);

  const whatsappUrl = `https://wa.me/${CONTACT_CONTENT.whatsappNumber}?text=${encodeURIComponent(
    CONTACT_CONTENT.whatsappPrefill
  )}`;

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!shouldRender) {
      document.body.style.overflow = "";
      return;
    }

    const curtainEl = curtainRef.current;
    const scrimEl = scrimRef.current;
    const secondaryEl = secondaryRef.current;
    const links = linkInnerRefs.current.filter(
      (el): el is HTMLSpanElement => el !== null
    );

    if (!curtainEl) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    timelineRef.current?.kill();

    if (isOpen) {
      hasNavigatedRef.current = false;
      lenis?.stop();
      document.body.style.overflow = "hidden";

      if (reducedMotion) {
        if (scrimEl) gsap.set(scrimEl, { opacity: 1 });
        gsap.set(curtainEl, { yPercent: 0 });
        if (links.length > 0) gsap.set(links, { yPercent: 0, opacity: 1 });
        if (secondaryEl) gsap.set(secondaryEl, { y: 0, opacity: 1 });
        return;
      }

      if (scrimEl) gsap.set(scrimEl, { opacity: 0 });
      gsap.set(curtainEl, { yPercent: -100 });
      if (links.length > 0) gsap.set(links, { yPercent: 110, opacity: 1 });
      if (secondaryEl) gsap.set(secondaryEl, { y: 14, opacity: 0 });

      const openTl = gsap.timeline();
      timelineRef.current = openTl;

      if (scrimEl) {
        openTl.to(scrimEl, { opacity: 1, duration: 0.4, ease: "power2.out" }, 0);
      }

      openTl.to(
        curtainEl,
        {
          yPercent: 0,
          duration: CURTAIN_DURATION,
          ease: CURTAIN_EASE,
        },
        0
      );

      if (links.length > 0) {
        openTl.to(
          links,
          {
            yPercent: 0,
            duration: 0.65,
            stagger: 0.06,
            ease: "power4.out",
          },
          0.52
        );
      }

      if (secondaryEl) {
        openTl.to(
          secondaryEl,
          {
            y: 0,
            opacity: 1,
            duration: 0.45,
            ease: "power3.out",
          },
          0.74
        );
      }

      return () => {
        openTl.kill();
      };
    }

    // Closing transition: tuck items briskly and retract sheet back to top.
    if (reducedMotion) {
      document.body.style.overflow = "";
      if (!hasNavigatedRef.current) {
        lenis?.start();
      }
      const frameId = window.requestAnimationFrame(() => {
        setIsClosing(false);
      });
      return () => window.cancelAnimationFrame(frameId);
    }

    const closeTl = gsap.timeline({
      onComplete: () => {
        document.body.style.overflow = "";
        if (!hasNavigatedRef.current) {
          lenis?.start();
        }
        setIsClosing(false);
      },
    });
    timelineRef.current = closeTl;

    if (links.length > 0) {
      closeTl.to(
        links,
        {
          yPercent: -28,
          opacity: 0,
          duration: 0.24,
          stagger: 0.03,
          ease: "power2.in",
        },
        0
      );
    }

    if (secondaryEl) {
      closeTl.to(
        secondaryEl,
        {
          y: -10,
          opacity: 0,
          duration: 0.2,
          ease: "power2.in",
        },
        0
      );
    }

    closeTl.to(
      curtainEl,
      {
        yPercent: -100,
        duration: CURTAIN_DURATION,
        ease: CURTAIN_EASE,
      },
      0.08
    );

    if (scrimEl) {
      closeTl.to(
        scrimEl,
        {
          opacity: 0,
          duration: 0.45,
          ease: "power2.inOut",
        },
        0.35
      );
    }

    return () => {
      closeTl.kill();
    };
  }, [shouldRender, isOpen, lenis]);

  useEffect(() => {
    return () => {
      timelineRef.current?.kill();
      document.body.style.overflow = "";
      lenis?.start();
    };
  }, [lenis]);

  const handleNavigate = useCallback(
    (event: MouseEvent<HTMLAnchorElement>, target: NavTarget) => {
      event.preventDefault();
      hasNavigatedRef.current = true;
      setHoveredIndex(null);
      document.body.style.overflow = "";

      if (lenis) {
        lenis.start();
        lenis.scrollTo(target === "top" ? 0 : target, {
          duration: LENIS_SCROLL_DURATION,
          easing: LENIS_SCROLL_EASING,
        });
      } else if (target === "top") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        document.querySelector(target)?.scrollIntoView({ behavior: "smooth" });
      }

      onClose();
    },
    [lenis, onClose]
  );

  if (!shouldRender || typeof document === "undefined") return null;

  return createPortal(
    <div
      id="site-nav-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={SITE_CONTENT.brand}
      className={cn(
        "fixed inset-0 z-[70]",
        isOpen ? "pointer-events-auto" : "pointer-events-none"
      )}
    >
      <div
        ref={scrimRef}
        onClick={onClose}
        aria-hidden="true"
        className="fixed inset-0 z-[70] bg-[#07080A]/65 backdrop-blur-sm"
      />

      <div
        ref={curtainRef}
        className="fixed inset-x-0 top-0 z-[75] bg-[#101216] ring-1 ring-white/[0.09] rounded-b-[28px] md:rounded-b-[38px] shadow-[0_32px_80px_rgba(0,0,0,0.65)] pt-24 sm:pt-28 pb-7 px-6 sm:px-10 md:px-14 max-h-[85svh] overflow-hidden"
      >
        <div className="w-full max-w-[1440px] mx-auto">
          <nav aria-label={SITE_CONTENT.brand}>
            <ul
              onMouseLeave={() => setHoveredIndex(null)}
              className="grid grid-cols-1 md:grid-cols-3 border-y border-white/[0.08]"
            >
              {SITE_CONTENT.navLinks.map((link, idx) => {
                const isDimmed = hoveredIndex !== null && hoveredIndex !== idx;
                return (
                  <li
                    key={link.target}
                    className={cn(
                      idx > 0 &&
                        "border-t border-white/[0.08] md:border-t-0 md:border-s md:border-white/[0.08]"
                    )}
                  >
                    <a
                      href={link.target === "top" ? "#top" : link.target}
                      onMouseEnter={() => setHoveredIndex(idx)}
                      onFocus={() => setHoveredIndex(idx)}
                      onBlur={() => setHoveredIndex(null)}
                      onClick={(event) => handleNavigate(event, link.target)}
                      className={cn(
                        "group flex items-center justify-between py-5 md:py-9 md:px-7 lg:px-9 transition-[opacity,background-color] duration-300 md:hover:bg-white/[0.03] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/75",
                        isDimmed ? "opacity-40" : "opacity-100"
                      )}
                    >
                      <div className="overflow-hidden py-1">
                        <span
                          ref={(el) => {
                            linkInnerRefs.current[idx] = el;
                          }}
                          className="block text-2xl sm:text-3xl lg:text-[2.15rem] font-bold leading-[1.22] text-[#F5F3EE] tracking-normal"
                        >
                          {link.label}
                        </span>
                      </div>

                      <ArrowUpLeft
                        size={22}
                        weight="bold"
                        aria-hidden="true"
                        className="shrink-0 text-white/35 transition-all duration-300 group-hover:text-[#F5F3EE] group-hover:-translate-x-1 group-hover:-translate-y-1"
                      />
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div
            ref={secondaryRef}
            className="mt-5 sm:mt-6 flex items-center justify-between gap-4 text-sm text-white/55"
          >
            <MenuSocialIcons />

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-2 text-white/75 transition-colors duration-200 hover:text-[#F5F3EE] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/80 rounded-full py-1 px-2 tracking-normal"
            >
              <span>{CONTACT_CONTENT.whatsappLabel}</span>
              <ArrowUpLeft
                size={16}
                weight="bold"
                aria-hidden="true"
                className="transition-transform duration-300 group-hover:-translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </a>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
