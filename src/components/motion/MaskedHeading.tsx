"use client";

/**
 * @module src/components/motion/MaskedHeading
 * @purpose Reveals multi-line Arabic headings via overflow-masked line translation without splitting characters.
 * @deps react, @gsap/react, @/src/lib/gsap, @/src/lib/motion-tokens, @/src/lib/cn
 * @invariants Never split Arabic text by characters; animate transform and opacity only; respect reduced motion.
 */
import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { cn } from "@/src/lib/cn";
import { gsap } from "@/src/lib/gsap";
import { GSAP_EASE_EDITORIAL, STAGGERS } from "@/src/lib/motion-tokens";

type HeadingTag = "h1" | "h2" | "h3";

interface MaskedHeadingProps {
  readonly lines: readonly string[];
  readonly as?: HeadingTag;
  readonly delay?: number;
  readonly triggerOnScroll?: boolean;
  readonly play?: boolean;
  readonly className?: string;
}

export function MaskedHeading({
  lines,
  as: Tag = "h1",
  delay = 0,
  triggerOnScroll = false,
  play = true,
  className,
}: MaskedHeadingProps) {
  const containerRef = useRef<HTMLHeadingElement | null>(null);

  useGSAP(
    () => {
      const root = containerRef.current;
      if (!root) return;

      const lineElements = root.querySelectorAll<HTMLElement>("[data-reveal-line]");
      if (lineElements.length === 0) return;

      let cancelled = false;
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set(lineElements, { yPercent: 0, opacity: 1 });
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.set(lineElements, { yPercent: 105, opacity: 0 });
        if (!play) return;

        const runReveal = () => {
          if (cancelled) return;
          gsap.to(lineElements, {
            yPercent: 0,
            opacity: 1,
            duration: 0.8,
            ease: GSAP_EASE_EDITORIAL,
            stagger: STAGGERS.base,
            delay,
            ...(triggerOnScroll
              ? {
                  scrollTrigger: {
                    trigger: root,
                    start: "top 85%",
                    once: true,
                  },
                }
              : {}),
          });
        };

        // Wait for webfont metrics before revealing to avoid a mid-animation glyph swap jump.
        if (document.fonts?.ready) {
          document.fonts.ready.then(runReveal);
        } else {
          runReveal();
        }
      });

      return () => {
        cancelled = true;
        mm.revert();
      };
    },
    { scope: containerRef, dependencies: [delay, triggerOnScroll, lines, play] }
  );

  return (
    <Tag ref={containerRef} className={cn("tracking-normal", className)}>
      {lines.map((line, index) => (
        <span key={`${index}-${line}`} className="block overflow-hidden">
          <span data-reveal-line className="block">
            {line}
          </span>
        </span>
      ))}
    </Tag>
  );
}
