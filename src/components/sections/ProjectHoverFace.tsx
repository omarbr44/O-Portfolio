"use client";

/**
 * @module src/components/sections/ProjectHoverFace
 * @purpose Renders the Smoked Ambient Glass diagonal RTL back face inside #work project cards.
 * @deps react, next/image, @gsap/react, @phosphor-icons/react, @/src/content/projects, @/src/lib/gsap
 * @invariants Never animate backdrop-filter or add will-change layers; keep exact 3-element layout; apply 45ms GSAP text stagger on reveal.
 */
import { useRef } from "react";
import Image from "next/image";
import { useGSAP } from "@gsap/react";
import { ArrowUpRight } from "@phosphor-icons/react";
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
            <span
              dir="ltr"
              className="font-mono tracking-wide tabular-nums"
            >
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

        {/* Bottom-Left Directional Action */}
        <span
          data-hover-stagger
          aria-hidden="true"
          className="self-end inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/15 text-white/75 transition-colors duration-300 group-hover:border-white/35 group-hover:text-white"
        >
          <ArrowUpRight
            size={14}
            weight="bold"
            className="transition-transform duration-300 group-hover:translate-x-[-2px] group-hover:translate-y-[-2px]"
          />
        </span>
      </div>
    </div>
  );
}
