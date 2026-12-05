"use client";

/**
 * @module src/components/sections/SelectedWork
 * @purpose Renders Selected Work cinema stages with ambient ink-aura bays, minimal glass-glint porthole, and hover-only iris video.
 * @deps react, next/image, next/link, @gsap/react, @/src/components/primitives/Container, @/src/content/projects, @/src/lib/cn, @/src/lib/fonts, @/src/lib/gsap
 * @invariants Never mount aperture video on touch devices or reduced motion; never show stageImage inside the lens; never play video off-hover.
 */
import { type PointerEvent, useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useGSAP } from "@gsap/react";
import { Container } from "@/src/components/primitives/Container";
import { type ProjectItem, PROJECTS, WORK_SECTION } from "@/src/content/projects";
import { cn } from "@/src/lib/cn";
import { mrDafoe } from "@/src/lib/fonts";
import { gsap } from "@/src/lib/gsap";

const RESTING_APERTURE_CLIP = "circle(14px at 28px 28px)";
const MICRO_GRAIN_BACKGROUND =
  "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E\")";

interface ProjectStageProps {
  readonly project: ProjectItem;
  readonly priority?: boolean;
}

function ProjectStage({ project, priority = false }: ProjectStageProps) {
  const stageRef = useRef<HTMLElement | null>(null);
  const bgParallaxRef = useRef<HTMLDivElement | null>(null);
  const stageZoomRef = useRef<HTMLDivElement | null>(null);
  const cardRef = useRef<HTMLAnchorElement | null>(null);
  const ambientLayerRef = useRef<HTMLDivElement | null>(null);
  const apertureLayerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const glintWrapRef = useRef<HTMLSpanElement | null>(null);
  const glintBarRef = useRef<HTMLSpanElement | null>(null);
  const apertureRingRef = useRef<HTMLSpanElement | null>(null);
  const signatureWrapRef = useRef<HTMLDivElement | null>(null);
  const signatureRevealRef = useRef<HTMLSpanElement | null>(null);

  const [canHover, setCanHover] = useState(false);

  const killActiveTweens = useCallback(() => {
    const targets = [
      apertureLayerRef.current,
      videoRef.current,
      glintWrapRef.current,
      apertureRingRef.current,
      signatureWrapRef.current,
      ambientLayerRef.current,
      stageZoomRef.current,
    ].filter(Boolean);

    if (targets.length > 0) {
      gsap.killTweensOf(targets);
    }
  }, []);

  useEffect(() => {
    const hoverQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const syncHoverCapability = () => {
      setCanHover(
        hoverQuery.matches &&
          !reducedMotionQuery.matches &&
          Boolean(project.previewVideo)
      );
    };

    // Defer initial capability sync so mount does not trigger synchronous setState warnings.
    const frameId = window.requestAnimationFrame(syncHoverCapability);
    hoverQuery.addEventListener("change", syncHoverCapability);
    reducedMotionQuery.addEventListener("change", syncHoverCapability);

    return () => {
      window.cancelAnimationFrame(frameId);
      hoverQuery.removeEventListener("change", syncHoverCapability);
      reducedMotionQuery.removeEventListener("change", syncHoverCapability);
    };
  }, [project.previewVideo]);

  useEffect(() => {
    const stage = stageRef.current;
    const video = videoRef.current;
    if (!stage || !video || !canHover) return;

    gsap.set(video, { scale: 1.12 });

    // Upgrade preload as the stage approaches view so frame 0 of the video is ready in the lens.
    const warmupObserver = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        if (entry.isIntersecting) {
          if (video.preload !== "auto") {
            video.preload = "auto";
          }
        } else {
          video.pause();
        }
      },
      { rootMargin: "300px 0px" }
    );

    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        video.pause();
      }
    };

    warmupObserver.observe(stage);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      warmupObserver.disconnect();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      killActiveTweens();
      video.pause();
    };
  }, [canHover, killActiveTweens]);

  useGSAP(
    () => {
      const stage = stageRef.current;
      const bg = bgParallaxRef.current;
      const sigReveal = signatureRevealRef.current;
      if (!stage || !bg) return;

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: reduce)", () => {
        if (sigReveal) {
          gsap.set(sigReveal, { clipPath: "none", opacity: 1 });
        }
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          bg,
          { yPercent: -3 },
          {
            yPercent: 3,
            ease: "none",
            scrollTrigger: {
              trigger: stage,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          }
        );

        if (sigReveal) {
          gsap.set(sigReveal, {
            clipPath: "inset(-25% 100% -25% -15%)",
            opacity: 0.9,
          });

          gsap.to(sigReveal, {
            clipPath: "inset(-25% -15% -25% -15%)",
            opacity: 1,
            duration: 1.35,
            ease: "power1.inOut",
            scrollTrigger: {
              trigger: signatureWrapRef.current ?? stage,
              start: "top 75%",
              once: true,
            },
          });
        }
      });

      return () => mm.revert();
    },
    { scope: stageRef }
  );

  useGSAP(
    () => {
      const glintBar = glintBarRef.current;
      if (!canHover || !glintBar) return;

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.set(glintBar, { xPercent: -50, x: -24, rotation: 28, opacity: 0 });

        const glintTl = gsap.timeline({
          repeat: -1,
          repeatDelay: 3.2,
          delay: 1.1,
        });

        glintTl
          .to(glintBar, {
            x: 24,
            duration: 0.9,
            ease: "power2.inOut",
          })
          .to(
            glintBar,
            {
              keyframes: [
                { opacity: 0.7, duration: 0.35, ease: "power1.in" },
                { opacity: 0, duration: 0.55, ease: "power1.out" },
              ],
            },
            0
          );
      });

      return () => mm.revert();
    },
    { scope: stageRef, dependencies: [canHover] }
  );

  const handleCardPointerEnter = (event: PointerEvent<HTMLAnchorElement>) => {
    if (!canHover || event.pointerType === "touch") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const card = cardRef.current;
    if (!card) return;

    killActiveTweens();

    const rect = card.getBoundingClientRect();
    const openRadius = Math.ceil(Math.hypot(rect.width, rect.height)) + 24;

    if (videoRef.current) {
      videoRef.current.preload = "auto";
      videoRef.current.play().catch(() => {});
      gsap.to(videoRef.current, {
        scale: 1,
        duration: 0.65,
        ease: "power3.out",
      });
    }

    if (apertureLayerRef.current) {
      gsap.to(apertureLayerRef.current, {
        clipPath: `circle(${openRadius}px at 28px 28px)`,
        duration: 0.65,
        ease: "power3.out",
      });
    }

    const ringTargets = [apertureRingRef.current, glintWrapRef.current].filter(
      Boolean
    );
    if (ringTargets.length > 0) {
      gsap.to(ringTargets, {
        scale: 1.6,
        opacity: 0,
        duration: 0.3,
        ease: "power2.out",
      });
    }

    if (signatureWrapRef.current) {
      gsap.to(signatureWrapRef.current, {
        opacity: 0,
        scale: 0.94,
        duration: 0.28,
        ease: "power2.out",
      });
    }

    if (ambientLayerRef.current) {
      gsap.to(ambientLayerRef.current, {
        opacity: 0,
        duration: 0.28,
        ease: "power2.out",
      });
    }

    if (stageZoomRef.current) {
      gsap.to(stageZoomRef.current, {
        scale: 1.03,
        duration: 0.7,
        ease: "power3.out",
      });
    }
  };

  const handleCardPointerLeave = (event: PointerEvent<HTMLAnchorElement>) => {
    if (!canHover || event.pointerType === "touch") return;

    killActiveTweens();

    if (apertureLayerRef.current) {
      gsap.to(apertureLayerRef.current, {
        clipPath: RESTING_APERTURE_CLIP,
        duration: 0.5,
        ease: "power3.inOut",
      });
    }

    if (videoRef.current) {
      gsap.to(videoRef.current, {
        scale: 1.12,
        duration: 0.5,
        ease: "power3.inOut",
        onComplete: () => {
          videoRef.current?.pause();
        },
      });
    }

    const ringTargets = [apertureRingRef.current, glintWrapRef.current].filter(
      Boolean
    );
    if (ringTargets.length > 0) {
      gsap.to(ringTargets, {
        scale: 1,
        opacity: 1,
        duration: 0.32,
        delay: 0.22,
        ease: "power2.out",
      });
    }

    if (signatureWrapRef.current) {
      gsap.to(signatureWrapRef.current, {
        opacity: 1,
        scale: 1,
        duration: 0.36,
        delay: 0.14,
        ease: "power2.out",
      });
    }

    if (ambientLayerRef.current) {
      gsap.to(ambientLayerRef.current, {
        opacity: 1,
        duration: 0.36,
        delay: 0.14,
        ease: "power2.out",
      });
    }

    if (stageZoomRef.current) {
      gsap.to(stageZoomRef.current, {
        scale: 1,
        duration: 0.6,
        ease: "power3.out",
      });
    }
  };

  return (
    <article
      ref={stageRef}
      data-work-stage
      className="relative h-[78dvh] min-h-[540px] md:h-[86dvh] w-full overflow-hidden rounded-2xl bg-[#0E1015]"
    >
      {/* Separate parallax and hover wrappers prevent ScrollTrigger from overwriting hover scale. */}
      <div
        ref={bgParallaxRef}
        className="absolute -inset-[0.5%] will-change-transform"
      >
        <div ref={stageZoomRef} className="relative h-full w-full will-change-transform">
          <Image
            src={project.stageImage}
            alt=""
            fill
            sizes="(max-width: 1600px) 100vw, 1600px"
            priority={priority}
            className="object-cover scale-[1.05]"
          />
        </div>
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#07080A]/65 via-transparent to-[#07080A]/25"
      />

      <div className="absolute -bottom-[1px] start-1/2 translate-x-1/2 md:start-auto md:translate-x-0 md:end-10 z-10 bg-[#07080A] pt-3 px-3 pb-[1px] rounded-t-[24px]">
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

        <Link
          ref={cardRef}
          href={project.href}
          aria-label={project.title}
          onPointerEnter={handleCardPointerEnter}
          onPointerLeave={handleCardPointerLeave}
          className="group relative block overflow-hidden rounded-xl w-[232px] sm:w-[285px] md:w-[320px] max-w-[calc(100vw-112px)] sm:max-w-none aspect-[16/10] bg-[#07080A] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#07080A]"
        >
          <span className="sr-only">{project.title}</span>

          <div
            ref={ambientLayerRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[5] will-change-[opacity]"
          >
            <div
              className="absolute inset-0"
              style={{
                background: `radial-gradient(circle at 50% 54%, ${project.accentColor}1A 0%, ${project.accentColor}08 38%, transparent 70%)`,
              }}
            />
            <div
              className="absolute inset-0 opacity-[0.035] bg-repeat"
              style={{ backgroundImage: MICRO_GRAIN_BACKGROUND }}
            />
          </div>

          <div
            ref={signatureWrapRef}
            className="relative z-10 flex h-full w-full items-center justify-center will-change-[transform,opacity]"
          >
            <span
              ref={signatureRevealRef}
              dir="ltr"
              style={{ color: project.accentColor }}
              className={cn(
                mrDafoe.className,
                "inline-block -rotate-6 text-[54px] sm:text-[62px] md:text-[68px] leading-[0.95] tracking-normal select-none px-3 py-2 will-change-[clip-path,opacity]"
              )}
            >
              {project.signature}
            </span>
          </div>

          {canHover && project.previewVideo && (
            <>
              <div
                ref={apertureLayerRef}
                style={{ clipPath: RESTING_APERTURE_CLIP }}
                className="pointer-events-none absolute inset-0 z-20 overflow-hidden rounded-xl will-change-[clip-path]"
              >
                <video
                  ref={videoRef}
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  poster={project.previewPoster}
                  aria-hidden="true"
                  className="h-full w-full object-cover will-change-transform"
                >
                  {project.previewVideo.webm && (
                    <source src={project.previewVideo.webm} type="video/webm" />
                  )}
                  <source src={project.previewVideo.mp4} type="video/mp4" />
                </video>
              </div>

              {/* Physical top/left offsets align the 28px glint & ring to clip-path center (28px, 28px). */}
              <span
                ref={glintWrapRef}
                aria-hidden="true"
                className="pointer-events-none absolute top-3.5 left-3.5 z-[25] h-7 w-7 overflow-hidden rounded-full will-change-[transform,opacity]"
              >
                <span
                  ref={glintBarRef}
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-3 left-1/2 h-14 w-2.5 -translate-x-1/2 bg-gradient-to-r from-transparent via-white/50 to-transparent opacity-0 will-change-transform"
                />
              </span>

              <span
                ref={apertureRingRef}
                aria-hidden="true"
                className="pointer-events-none absolute top-3.5 left-3.5 z-30 h-7 w-7 rounded-full border border-white/35 transition-none will-change-[transform,opacity]"
              />
            </>
          )}
        </Link>
      </div>
    </article>
  );
}

export function SelectedWork() {
  return (
    <section
      id="work"
      aria-label={WORK_SECTION.heading}
      className="bg-[#07080A] pt-24 md:pt-28 pb-10 md:pb-16"
    >
      <Container className="pb-6 flex items-center justify-between">
        <h2 className="text-xs font-light tracking-normal text-white/55">
          {WORK_SECTION.heading}
        </h2>
        <span className="text-xs font-light tracking-normal text-white/40">
          {WORK_SECTION.range}
        </span>
      </Container>

      <div className="px-4 md:px-6 max-w-[1600px] mx-auto space-y-8 md:space-y-12">
        {PROJECTS.map((project, idx) => (
          <ProjectStage
            key={project.index}
            project={project}
            priority={idx === 0}
          />
        ))}
      </div>
    </section>
  );
}
