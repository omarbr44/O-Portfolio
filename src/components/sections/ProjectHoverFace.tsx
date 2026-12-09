"use client";

/**
 * @module src/components/sections/ProjectHoverFace
 * @purpose Renders the Smoked Ambient Glass diagonal RTL back face inside #work project cards.
 * @deps react, next/image, @gsap/react, @/src/content/projects, @/src/lib/gsap
 * @invariants Never animate backdrop-filter or add will-change layers; keep exact 3-element layout; apply 45ms GSAP text stagger on reveal.
 */
import { useRef } from "react";
import Image from "next/image";
import { useGSAP } from "@gsap/react";
import { type ProjectItem } from "@/src/content/projects";
import { gsap } from "@/src/lib/gsap";

interface ProjectHoverFaceProps {
  readonly project: ProjectItem;
  readonly isVisible: boolean;
}

export function ProjectHoverFace({ project, isVisible }: ProjectHoverFaceProps) {
  const faceRef = useRef<HTMLDivElement | null>(null);

  useGSAP(
    () => {
      const container = faceRef.current;
      if (!container) return;

      const items = container.querySelectorAll<HTMLElement>(
        "[data-hover-stagger]"
      );
      if (items.length === 0) return;

      gsap.killTweensOf(items);

      if (!isVisible) {
        gsap.set(items, { y: 8, opacity: 0 });
        return;
      }

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        gsap.set(items, { y: 0, opacity: 1 });
        return;
      }

      gsap.fromTo(
        items,
        { y: 8, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.34,
          stagger: 0.045,
          delay: 0.08,
          ease: "power3.out",
        }
      );
    },
    { scope: faceRef, dependencies: [isVisible, project.index] }
  );

  return (
    <div
      ref={faceRef}
      dir="rtl"
      className="absolute inset-0 flex h-full w-full flex-col justify-between overflow-hidden rounded-xl border border-white/[0.08] bg-[#07080A] p-6"
    >
      <Image
        src={project.stageImage}
        alt=""
        fill
        sizes="320px"
        unoptimized
        className="pointer-events-none select-none object-cover scale-110 blur-2xl opacity-[0.20]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[#07080A]/80"
      />

      <div className="relative z-10 flex h-full w-full flex-col justify-between">
        {/* Top-Right Cohesive Text Group */}
        <div className="flex flex-col items-start gap-2.5 text-right">
          <span
            data-hover-stagger
            className="text-xs text-white/45 tracking-normal"
          >
            <span dir="ltr" className="font-mono tracking-wide tabular-nums">
              {project.number}
            </span>{" "}
            / {project.category}
          </span>

          <p
            data-hover-stagger
            className="text-[1.05rem] md:text-lg font-medium leading-snug text-white/95 max-w-[24ch] tracking-normal"
          >
            {project.statement}
          </p>
        </div>

        {/* Bottom-Left Directional Action (symmetric 4.5..11.5 bounds centered at 8,8; no group-hover shift so icon stays dead-center) */}
        <span
          data-hover-stagger
          aria-hidden="true"
          className="self-end inline-flex w-10 h-10 shrink-0 items-center justify-center leading-none rounded-full border border-white/15 text-white/75 transition-colors duration-300 group-hover:border-white/35 group-hover:text-white"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
            className="block"
          >
            <path
              d="M4.5 11.5L11.5 4.5M5.5 4.5H11.5V10.5"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </div>
    </div>
  );
}
