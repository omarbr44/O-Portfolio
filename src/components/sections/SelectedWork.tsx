"use client";

/**
 * @module src/components/sections/SelectedWork
 * @purpose Renders Selected Work as a 4-project desktop pinned Macro Iris Bloom stage with a mobile single-stage tap/swipe Macro Iris fallback.
 * @deps react, next/image, next/link, @gsap/react, lenis/react, @/src/components/primitives/Container, @/src/content/projects, @/src/lib/cn, @/src/lib/fonts, @/src/lib/gsap
 * @invariants Never mount aperture video on touch/reduced-motion; keep desktop and mobile state isolated; animate compositor properties only.
 */
import {
  type PointerEvent,
  type TouchEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import Image from "next/image";
import Link from "next/link";
import { useGSAP } from "@gsap/react";
import { useLenis } from "lenis/react";
import { Container } from "@/src/components/primitives/Container";
import { PROJECTS, WORK_SECTION, WORK_UI } from "@/src/content/projects";
import { cn } from "@/src/lib/cn";
import { mrDafoe } from "@/src/lib/fonts";
import { gsap, ScrollTrigger } from "@/src/lib/gsap";

const RESTING_APERTURE_CLIP = "circle(14px at 28px 28px)";
const MICRO_GRAIN_BACKGROUND =
  "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E\")";

const INITIAL_DWELL = 0.22;
const WIPE_DURATION = 0.78;
const PLATEAU_DWELL = 0.3;
const TOTAL_DURATION =
  INITIAL_DWELL + (PROJECTS.length - 1) * (WIPE_DURATION + PLATEAU_DWELL);

// Exact normalized progress centers for each project's resting dwell plateau.
const CHAPTER_PROGRESS = PROJECTS.map((_, idx) => {
  if (idx === 0) return (INITIAL_DWELL * 0.5) / TOTAL_DURATION;
  const plateauEnd = INITIAL_DWELL + idx * (WIPE_DURATION + PLATEAU_DWELL);
  return (plateauEnd - PLATEAU_DWELL * 0.5) / TOTAL_DURATION;
});

// Normalized wipe midpoints where each incoming stage crosses ~50% transition progress.
const WIPE_MIDPOINTS = PROJECTS.slice(0, -1).map((_, idx) => {
  const wipeStart = INITIAL_DWELL + idx * (WIPE_DURATION + PLATEAU_DWELL);
  return (wipeStart + WIPE_DURATION * 0.5) / TOTAL_DURATION;
});

function MobileStageIris({
  prefersReducedMotion,
}: {
  readonly prefersReducedMotion: boolean;
}) {
  const mobileFrameRef = useRef<HTMLDivElement | null>(null);
  const mobileBayRef = useRef<HTMLDivElement | null>(null);
  const mobileLayerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const mobileImageRefs = useRef<(HTMLDivElement | null)[]>([]);
  const mobileVeilRefs = useRef<(HTMLDivElement | null)[]>([]);
  const mobileSigRef = useRef<HTMLSpanElement | null>(null);
  const mobileProgressRef = useRef<HTMLSpanElement | null>(null);

  const mobileActiveIndexRef = useRef(0);
  const isMobileAnimatingRef = useRef(false);
  const isMobileInViewRef = useRef(false);
  const isTouchingMobileRef = useRef(false);
  const mobileTlRef = useRef<gsap.core.Timeline | null>(null);
  const mobileAutoTweenRef = useRef<gsap.core.Tween | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const hasMountedSigRef = useRef(false);

  const [mobileActiveIndex, setMobileActiveIndex] = useState(0);

  const resumeMobileAutoplayIfEligible = useCallback(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (isMobileInViewRef.current && !isTouchingMobileRef.current && !document.hidden) {
      mobileAutoTweenRef.current?.resume();
    }
  }, []);

  useEffect(() => {
    mobileLayerRefs.current.forEach((layer, idx) => {
      if (!layer) return;
      gsap.set(layer, {
        zIndex: idx === 0 ? 10 : 1,
        opacity: idx === 0 ? 1 : 0,
        clipPath: "none",
      });
    });

    const frameEl = mobileFrameRef.current;
    let observer: IntersectionObserver | null = null;

    if (frameEl) {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          isMobileInViewRef.current = entry.isIntersecting;
          if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            return;
          }
          if (entry.isIntersecting && !isTouchingMobileRef.current && !document.hidden) {
            mobileAutoTweenRef.current?.resume();
          } else {
            mobileAutoTweenRef.current?.pause();
          }
        },
        { threshold: 0.55 }
      );
      observer.observe(frameEl);
    }

    const handleVisibilityChange = () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        return;
      }
      if (document.hidden) {
        mobileAutoTweenRef.current?.pause();
      } else {
        resumeMobileAutoplayIfEligible();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      observer?.disconnect();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      mobileAutoTweenRef.current?.kill();
      mobileAutoTweenRef.current = null;
      mobileTlRef.current?.kill();
    };
  }, [resumeMobileAutoplayIfEligible]);

  useGSAP(
    () => {
      const sigEl = mobileSigRef.current;
      if (!sigEl) return;

      if (!hasMountedSigRef.current) {
        hasMountedSigRef.current = true;
        return;
      }

      if (prefersReducedMotion) {
        gsap.set(sigEl, { clipPath: "none", opacity: 1 });
        return;
      }

      gsap.killTweensOf(sigEl);
      gsap.fromTo(
        sigEl,
        {
          clipPath: "inset(-25% 100% -25% -15%)",
          opacity: 0.9,
        },
        {
          clipPath: "inset(-25% -15% -25% -15%)",
          opacity: 1,
          duration: 0.6,
          ease: "power2.out",
        }
      );
    },
    { scope: mobileBayRef, dependencies: [mobileActiveIndex, prefersReducedMotion] }
  );

  const goToMobileProject = useCallback((targetIndex: number): boolean => {
    const currentIndex = mobileActiveIndexRef.current;
    if (
      isMobileAnimatingRef.current ||
      targetIndex === currentIndex ||
      targetIndex < 0 ||
      targetIndex >= PROJECTS.length
    ) {
      return false;
    }

    const frameEl = mobileFrameRef.current;
    const bayEl = mobileBayRef.current;
    const incomingLayer = mobileLayerRefs.current[targetIndex];
    const incomingImage = mobileImageRefs.current[targetIndex];
    const outgoingLayer = mobileLayerRefs.current[currentIndex];
    const outgoingImage = mobileImageRefs.current[currentIndex];
    const outgoingVeil = mobileVeilRefs.current[currentIndex];

    if (!frameEl || !bayEl || !incomingLayer || !outgoingLayer) {
      return false;
    }

    isMobileAnimatingRef.current = true;
    mobileActiveIndexRef.current = targetIndex;
    setMobileActiveIndex(targetIndex);

    mobileTlRef.current?.kill();

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.set(incomingLayer, { zIndex: 20, opacity: 0, clipPath: "none" });
      gsap.set(outgoingLayer, { zIndex: 10, clipPath: "none" });

      const reducedTl = gsap.timeline({
        onComplete: () => {
          gsap.set(outgoingLayer, { zIndex: 1, opacity: 0, clipPath: "none" });
          gsap.set(incomingLayer, { zIndex: 10, opacity: 1, clipPath: "none" });
          isMobileAnimatingRef.current = false;
        },
      });

      reducedTl
        .to(outgoingLayer, { opacity: 0, duration: 0.2, ease: "power1.out" }, 0)
        .to(incomingLayer, { opacity: 1, duration: 0.2, ease: "power1.out" }, 0);

      mobileTlRef.current = reducedTl;
      return true;
    }

    const frameRect = frameEl.getBoundingClientRect();
    const bayRect = bayEl.getBoundingClientRect();
    const cx = Math.round(bayRect.left - frameRect.left + bayRect.width * 0.5);
    const cy = Math.round(bayRect.top - frameRect.top + bayRect.height * 0.5);
    const maxR = Math.ceil(Math.hypot(frameRect.width, frameRect.height)) + 32;

    gsap.set(outgoingLayer, { zIndex: 10, opacity: 1, clipPath: "none" });
    if (outgoingVeil) {
      gsap.set(outgoingVeil, { opacity: 0, willChange: "opacity" });
    }
    if (outgoingImage) {
      gsap.set(outgoingImage, { scale: 1, willChange: "transform" });
    }

    gsap.set(incomingLayer, {
      zIndex: 20,
      opacity: 1,
      clipPath: `circle(0px at ${cx}px ${cy}px)`,
      willChange: "clip-path",
    });
    if (incomingImage) {
      gsap.set(incomingImage, { scale: 1.07, willChange: "transform" });
    }

    const irisTl = gsap.timeline({
      onComplete: () => {
        gsap.set(outgoingLayer, {
          zIndex: 1,
          opacity: 0,
          clipPath: "none",
          clearProps: "willChange",
        });
        if (outgoingVeil) {
          gsap.set(outgoingVeil, { opacity: 0, clearProps: "willChange" });
        }
        if (outgoingImage) {
          gsap.set(outgoingImage, { scale: 1, clearProps: "willChange" });
        }
        gsap.set(incomingLayer, {
          zIndex: 10,
          clipPath: "none",
          clearProps: "willChange",
        });
        if (incomingImage) {
          gsap.set(incomingImage, { clearProps: "willChange" });
        }
        isMobileAnimatingRef.current = false;
      },
    });

    irisTl.to(
      incomingLayer,
      {
        clipPath: `circle(${maxR}px at ${cx}px ${cy}px)`,
        duration: 0.65,
        ease: "power3.inOut",
      },
      0
    );

    if (incomingImage) {
      irisTl.to(
        incomingImage,
        { scale: 1, duration: 0.65, ease: "power3.inOut" },
        0
      );
    }

    if (outgoingVeil) {
      irisTl.to(
        outgoingVeil,
        { opacity: 0.4, duration: 0.65, ease: "power3.inOut" },
        0
      );
    }

    if (outgoingImage) {
      irisTl.to(
        outgoingImage,
        { scale: 0.96, duration: 0.65, ease: "power3.inOut" },
        0
      );
    }

    mobileTlRef.current = irisTl;
    return true;
  }, []);

  useEffect(() => {
    const progressEl = mobileProgressRef.current;
    mobileAutoTweenRef.current?.kill();
    mobileAutoTweenRef.current = null;

    if (!progressEl) return;

    if (
      prefersReducedMotion ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      gsap.set(progressEl, { scaleX: 1 });
      return;
    }

    const autoTween = gsap.fromTo(
      progressEl,
      { scaleX: 0 },
      {
        scaleX: 1,
        duration: 5.5,
        ease: "none",
        onComplete: () => {
          const next = (mobileActiveIndexRef.current + 1) % PROJECTS.length;
          goToMobileProject(next);
        },
      }
    );

    if (
      !isMobileInViewRef.current ||
      isTouchingMobileRef.current ||
      document.hidden
    ) {
      autoTween.pause();
    }

    mobileAutoTweenRef.current = autoTween;

    return () => {
      autoTween.kill();
    };
  }, [mobileActiveIndex, prefersReducedMotion, goToMobileProject]);

  const handleTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    isTouchingMobileRef.current = true;
    mobileAutoTweenRef.current?.pause();
    const touch = event.touches[0];
    if (!touch) return;
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    isTouchingMobileRef.current = false;
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start) {
      resumeMobileAutoplayIfEligible();
      return;
    }

    const touch = event.changedTouches[0];
    if (!touch) {
      resumeMobileAutoplayIfEligible();
      return;
    }

    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;

    // Require clear horizontal intent so normal vertical page scrolling passes through untouched.
    if (Math.abs(dx) <= 40 || Math.abs(dx) <= Math.abs(dy) * 1.2) {
      resumeMobileAutoplayIfEligible();
      return;
    }

    let didTransition = false;
    if (dx < -40) {
      didTransition = goToMobileProject(
        Math.min(PROJECTS.length - 1, mobileActiveIndexRef.current + 1)
      );
    } else if (dx > 40) {
      didTransition = goToMobileProject(
        Math.max(0, mobileActiveIndexRef.current - 1)
      );
    }

    if (!didTransition) {
      resumeMobileAutoplayIfEligible();
    }
  };

  const handleTouchCancel = () => {
    touchStartRef.current = null;
    isTouchingMobileRef.current = false;
    resumeMobileAutoplayIfEligible();
  };

  const mobileActiveProject = PROJECTS[mobileActiveIndex] ?? PROJECTS[0];

  return (
    <div
      className={cn(
        "w-full bg-[#07080A] pt-14 pb-5 px-3",
        prefersReducedMotion ? "block" : "md:hidden"
      )}
    >
      <div
        ref={mobileFrameRef}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchCancel}
        className="relative h-[72svh] min-h-[460px] max-h-[640px] w-full overflow-hidden rounded-[24px] bg-[#07080A] touch-pan-y"
      >
        {PROJECTS.map((project, idx) => (
          <div
            key={project.index}
            ref={(el) => {
              mobileLayerRefs.current[idx] = el;
            }}
            className={cn(
              "absolute inset-0 overflow-hidden",
              idx === 0 ? "z-10 opacity-100" : "z-[1] opacity-0"
            )}
          >
            <div
              ref={(el) => {
                mobileImageRefs.current[idx] = el;
              }}
              className="relative h-full w-full"
            >
              <Image
                src={project.stageImage}
                alt=""
                fill
                sizes="100vw"
                priority={idx === 0}
                className="object-cover"
              />
            </div>

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#07080A]/65 via-transparent to-[#07080A]/25"
            />

            <div
              ref={(el) => {
                mobileVeilRefs.current[idx] = el;
              }}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[#07080A] opacity-0"
            />
          </div>
        ))}

        {/* Stationary Bottom-Center Carved Bay (physical horizontal centering matches the circular iris origin) */}
        <div
          ref={mobileBayRef}
          className="absolute bottom-0 left-1/2 -translate-x-1/2 z-30 pt-3 px-3 pb-0 rounded-t-[24px] bg-[#07080A]"
        >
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
            href={mobileActiveProject.href}
            aria-label={mobileActiveProject.title}
            className="relative flex w-[240px] sm:w-[270px] aspect-[16/10] items-center justify-center overflow-hidden rounded-xl bg-[#07080A] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#07080A]"
          >
            <span className="sr-only">{mobileActiveProject.title}</span>

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-[5]"
            >
              {PROJECTS.map((project, idx) => (
                <div
                  key={project.index}
                  className={cn(
                    "absolute inset-0 transition-opacity duration-500",
                    mobileActiveIndex === idx ? "opacity-100" : "opacity-0"
                  )}
                  style={{
                    background: `radial-gradient(circle at 50% 54%, ${project.accentColor}1A 0%, ${project.accentColor}08 38%, transparent 70%)`,
                  }}
                />
              ))}
              <div
                className="absolute inset-0 opacity-[0.035] bg-repeat"
                style={{ backgroundImage: MICRO_GRAIN_BACKGROUND }}
              />
            </div>

            <span
              ref={mobileSigRef}
              dir="ltr"
              style={{ color: mobileActiveProject.accentColor }}
              className={cn(
                mrDafoe.className,
                "relative z-10 inline-block -rotate-6 text-[48px] sm:text-[54px] leading-[0.95] tracking-normal select-none px-3 py-2 will-change-[clip-path,opacity]"
              )}
            >
              {mobileActiveProject.signature}
            </span>
          </Link>
        </div>
      </div>

      {/* Compact Horizontal Morphing Chapter Bars */}
      <div className="mt-4 flex justify-center">
        <nav
          aria-label={WORK_UI.chapterAriaLabel}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#0D0F14]/90 border border-white/10 px-3 py-1.5"
        >
          {PROJECTS.map((project, idx) => {
            const isActive = mobileActiveIndex === idx;
            return (
              <button
                key={project.index}
                type="button"
                onClick={() => goToMobileProject(idx)}
                aria-label={`${WORK_UI.jumpToProjectPrefix} ${project.title}`}
                aria-current={isActive ? "step" : undefined}
                className="group flex items-center justify-center rounded-full py-2 px-1 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white"
              >
                {isActive ? (
                  <span className="relative block h-[3px] w-9 overflow-hidden rounded-full bg-white/15">
                    <span
                      ref={mobileProgressRef}
                      aria-hidden="true"
                      style={{
                        backgroundColor: project.accentColor,
                        boxShadow: `0 0 10px ${project.accentColor}66`,
                      }}
                      className="block h-full w-full rounded-full origin-right will-change-transform"
                    />
                  </span>
                ) : (
                  <span
                    aria-hidden="true"
                    className="block h-[3px] w-3 rounded-full bg-white/25 transition-all duration-300 ease-out group-hover:bg-white/55"
                  />
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}

export function SelectedWork() {
  const lenis = useLenis();
  const desktopPinRef = useRef<HTMLDivElement | null>(null);
  const stageFrameRef = useRef<HTMLDivElement | null>(null);
  const bayShellRef = useRef<HTMLDivElement | null>(null);
  const stRef = useRef<ScrollTrigger | null>(null);

  const stageLayerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const stageParallaxRefs = useRef<(HTMLDivElement | null)[]>([]);
  const stageHoverRefs = useRef<(HTMLDivElement | null)[]>([]);
  const stageVeilRefs = useRef<(HTMLDivElement | null)[]>([]);

  const cardRef = useRef<HTMLAnchorElement | null>(null);
  const ambientLayerRef = useRef<HTMLDivElement | null>(null);
  const apertureLayerRef = useRef<HTMLDivElement | null>(null);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const glintWrapRef = useRef<HTMLSpanElement | null>(null);
  const glintBarRef = useRef<HTMLSpanElement | null>(null);
  const apertureRingRef = useRef<HTMLSpanElement | null>(null);
  const signatureWrapRef = useRef<HTMLDivElement | null>(null);
  const signatureRevealRef = useRef<HTMLSpanElement | null>(null);

  const activeIndexRef = useRef(0);
  const isCardHoveredRef = useRef(false);
  const hasWarmedVideosRef = useRef(false);
  const hasEnteredWorkRef = useRef(false);

  const [activeIndex, setActiveIndex] = useState(0);
  const [canHover, setCanHover] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  const pauseAllVideos = useCallback(() => {
    videoRefs.current.forEach((video) => {
      video?.pause();
    });
  }, []);

  const killHoverTweens = useCallback(() => {
    const targets = [
      apertureLayerRef.current,
      glintWrapRef.current,
      apertureRingRef.current,
      signatureWrapRef.current,
      ambientLayerRef.current,
      ...videoRefs.current,
      ...stageHoverRefs.current,
    ].filter(Boolean);

    if (targets.length > 0) {
      gsap.killTweensOf(targets);
    }
  }, []);

  const closeIrisImmediate = useCallback(() => {
    isCardHoveredRef.current = false;
    killHoverTweens();
    pauseAllVideos();

    if (apertureLayerRef.current) {
      gsap.set(apertureLayerRef.current, { clipPath: RESTING_APERTURE_CLIP });
    }
    videoRefs.current.forEach((video) => {
      if (video) gsap.set(video, { scale: 1.12 });
    });
    const ringTargets = [apertureRingRef.current, glintWrapRef.current].filter(
      Boolean
    );
    if (ringTargets.length > 0) {
      gsap.set(ringTargets, { scale: 1, opacity: 1 });
    }
    if (signatureWrapRef.current) {
      gsap.set(signatureWrapRef.current, { opacity: 1, scale: 1 });
    }
    if (ambientLayerRef.current) {
      gsap.set(ambientLayerRef.current, { opacity: 1 });
    }
    stageHoverRefs.current.forEach((hoverEl) => {
      if (hoverEl) gsap.set(hoverEl, { scale: 1 });
    });
  }, [killHoverTweens, pauseAllVideos]);

  const runSignatureInkWrite = useCallback(() => {
    const sigReveal = signatureRevealRef.current;
    if (!sigReveal) return;

    gsap.killTweensOf(sigReveal);
    gsap.fromTo(
      sigReveal,
      {
        clipPath: "inset(-25% 100% -25% -15%)",
        opacity: 0.9,
      },
      {
        clipPath: "inset(-25% -15% -25% -15%)",
        opacity: 1,
        duration: 0.7,
        ease: "power2.out",
      }
    );
  }, []);

  useEffect(() => {
    const hoverQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const syncCapabilities = () => {
      const reduced = reducedMotionQuery.matches;
      setPrefersReducedMotion(reduced);
      setCanHover(hoverQuery.matches && !reduced);
    };

    // Defer initial capability sync so mount does not trigger synchronous setState warnings.
    const frameId = window.requestAnimationFrame(syncCapabilities);
    hoverQuery.addEventListener("change", syncCapabilities);
    reducedMotionQuery.addEventListener("change", syncCapabilities);

    return () => {
      window.cancelAnimationFrame(frameId);
      hoverQuery.removeEventListener("change", syncCapabilities);
      reducedMotionQuery.removeEventListener("change", syncCapabilities);
    };
  }, []);

  useEffect(() => {
    if (!canHover) return;

    videoRefs.current.forEach((video) => {
      if (video) gsap.set(video, { scale: 1.12 });
    });

    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        pauseAllVideos();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      killHoverTweens();
      pauseAllVideos();
    };
  }, [canHover, killHoverTweens, pauseAllVideos]);

  useGSAP(
    () => {
      const pinEl = desktopPinRef.current;
      if (!pinEl) return;

      const mm = gsap.matchMedia();

      mm.add(
        "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
        () => {
          const sigReveal = signatureRevealRef.current;
          if (sigReveal && !hasEnteredWorkRef.current) {
            gsap.set(sigReveal, {
              clipPath: "inset(-25% 100% -25% -15%)",
              opacity: 0.9,
            });
          }

          const getIrisMetrics = () => {
            const frameRect = stageFrameRef.current?.getBoundingClientRect();
            const bayRect = bayShellRef.current?.getBoundingClientRect();
            if (!frameRect || !bayRect) {
              return { cx: 160, cy: 500, maxR: 1800 };
            }
            const cx = Math.round(
              bayRect.left - frameRect.left + bayRect.width * 0.5
            );
            const cy = Math.round(
              bayRect.top - frameRect.top + bayRect.height * 0.5
            );
            const maxR =
              Math.ceil(Math.hypot(frameRect.width, frameRect.height)) + 40;
            return { cx, cy, maxR };
          };

          const initialIris = getIrisMetrics();

          PROJECTS.forEach((_, idx) => {
            const layer = stageLayerRefs.current[idx];
            const parallax = stageParallaxRefs.current[idx];
            const veil = stageVeilRefs.current[idx];

            if (veil) {
              gsap.set(veil, { opacity: 0 });
            }

            if (layer) {
              gsap.set(layer, {
                clipPath:
                  idx === 0
                    ? `circle(${initialIris.maxR}px at ${initialIris.cx}px ${initialIris.cy}px)`
                    : `circle(0px at ${initialIris.cx}px ${initialIris.cy}px)`,
                opacity: 1,
                scale: 1,
              });
            }
            if (parallax) {
              gsap.set(parallax, { scale: idx === 0 ? 1 : 1.08 });
            }
          });

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: pinEl,
              start: "top top",
              end: () => `+=${(PROJECTS.length - 1) * 115}%`,
              pin: true,
              scrub: 0.65,
              anticipatePin: 1,
              invalidateOnRefresh: true,
              onEnter: () => {
                if (!hasEnteredWorkRef.current) {
                  hasEnteredWorkRef.current = true;
                  runSignatureInkWrite();
                }
              },
              onUpdate: (self) => {
                const progress = self.progress;
                let nextIndex = 0;
                for (let i = 0; i < WIPE_MIDPOINTS.length; i += 1) {
                  if (progress >= WIPE_MIDPOINTS[i]) {
                    nextIndex = i + 1;
                  }
                }

                if (nextIndex !== activeIndexRef.current) {
                  activeIndexRef.current = nextIndex;
                  if (isCardHoveredRef.current) {
                    closeIrisImmediate();
                  }
                  setActiveIndex(nextIndex);
                }
              },
            },
          });

          stRef.current = tl.scrollTrigger ?? null;

          // Project 0 initial resting dwell before first transition.
          tl.to({}, { duration: INITIAL_DWELL });

          for (let i = 0; i < PROJECTS.length - 1; i += 1) {
            const incomingLayer = stageLayerRefs.current[i + 1];
            const incomingParallax = stageParallaxRefs.current[i + 1];
            const outgoingLayer = stageLayerRefs.current[i];
            const outgoingVeil = stageVeilRefs.current[i];

            const wipeStart =
              INITIAL_DWELL + i * (WIPE_DURATION + PLATEAU_DWELL);

            if (incomingLayer) {
              tl.fromTo(
                incomingLayer,
                {
                  clipPath: () => {
                    const m = getIrisMetrics();
                    return `circle(0px at ${m.cx}px ${m.cy}px)`;
                  },
                },
                {
                  clipPath: () => {
                    const m = getIrisMetrics();
                    return `circle(${m.maxR}px at ${m.cx}px ${m.cy}px)`;
                  },
                  duration: WIPE_DURATION,
                  ease: "power2.inOut",
                },
                wipeStart
              );
            }
            if (incomingParallax) {
              tl.to(
                incomingParallax,
                {
                  scale: 1,
                  duration: WIPE_DURATION,
                  ease: "power2.inOut",
                },
                wipeStart
              );
            }
            if (outgoingLayer) {
              tl.to(
                outgoingLayer,
                {
                  scale: 0.97,
                  duration: WIPE_DURATION,
                  ease: "power2.inOut",
                },
                wipeStart
              );
            }
            if (outgoingVeil) {
              tl.to(
                outgoingVeil,
                {
                  opacity: 0.42,
                  duration: WIPE_DURATION,
                  ease: "power2.inOut",
                },
                wipeStart
              );
            }

            // Resting dwell plateau after transition completes.
            tl.to({}, { duration: PLATEAU_DWELL }, wipeStart + WIPE_DURATION);
          }

          ScrollTrigger.refresh();

          return () => {
            stRef.current = null;
          };
        }
      );

      return () => mm.revert();
    },
    {
      scope: desktopPinRef,
      dependencies: [closeIrisImmediate, runSignatureInkWrite],
    }
  );

  useGSAP(
    () => {
      if (prefersReducedMotion || !hasEnteredWorkRef.current) return;
      runSignatureInkWrite();
    },
    {
      scope: desktopPinRef,
      dependencies: [activeIndex, prefersReducedMotion, runSignatureInkWrite],
    }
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
    { scope: desktopPinRef, dependencies: [canHover] }
  );

  const handleStageFramePointerEnter = (event: PointerEvent<HTMLDivElement>) => {
    if (!canHover || event.pointerType === "touch" || hasWarmedVideosRef.current) {
      return;
    }

    hasWarmedVideosRef.current = true;
    videoRefs.current.forEach((video) => {
      if (video && video.preload !== "auto") {
        video.preload = "auto";
      }
    });
  };

  const handleCardPointerEnter = (event: PointerEvent<HTMLAnchorElement>) => {
    if (!canHover || event.pointerType === "touch") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const card = cardRef.current;
    if (!card) return;

    isCardHoveredRef.current = true;
    killHoverTweens();

    const rect = card.getBoundingClientRect();
    const openRadius = Math.ceil(Math.hypot(rect.width, rect.height)) + 24;
    const currentIdx = activeIndexRef.current;
    const activeVideo = videoRefs.current[currentIdx];
    const activeStageHover = stageHoverRefs.current[currentIdx];

    if (activeVideo) {
      activeVideo.preload = "auto";
      activeVideo.play().catch(() => {});
      gsap.to(activeVideo, {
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

    if (activeStageHover) {
      gsap.to(activeStageHover, {
        scale: 1.03,
        duration: 0.7,
        ease: "power3.out",
      });
    }
  };

  const handleCardPointerLeave = (event: PointerEvent<HTMLAnchorElement>) => {
    if (!canHover || event.pointerType === "touch") return;

    isCardHoveredRef.current = false;
    killHoverTweens();

    if (apertureLayerRef.current) {
      gsap.to(apertureLayerRef.current, {
        clipPath: RESTING_APERTURE_CLIP,
        duration: 0.5,
        ease: "power3.inOut",
      });
    }

    const currentIdx = activeIndexRef.current;
    const activeVideo = videoRefs.current[currentIdx];
    if (activeVideo) {
      gsap.to(activeVideo, {
        scale: 1.12,
        duration: 0.5,
        ease: "power3.inOut",
        onComplete: () => {
          pauseAllVideos();
        },
      });
    } else {
      pauseAllVideos();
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

    stageHoverRefs.current.forEach((hoverEl) => {
      if (hoverEl) {
        gsap.to(hoverEl, {
          scale: 1,
          duration: 0.6,
          ease: "power3.out",
        });
      }
    });
  };

  const handleChapterClick = (idx: number) => {
    const st = stRef.current;
    if (!st) return;

    const targetY = st.start + (st.end - st.start) * CHAPTER_PROGRESS[idx];
    if (lenis) {
      lenis.scrollTo(targetY, { duration: 1.1 });
    } else {
      window.scrollTo({ top: targetY, behavior: "smooth" });
    }
  };

  const activeProject = PROJECTS[activeIndex] ?? PROJECTS[0];

  return (
    <section
      id="work"
      aria-label={WORK_SECTION.heading}
      className="relative z-10 isolate bg-[#07080A] pt-24 md:pt-28 pb-10 md:pb-16"
    >
      <Container className="pb-6 flex items-center justify-between">
        <h2 className="text-xs font-light tracking-normal text-white/55">
          {WORK_SECTION.heading}
        </h2>
        <span className="text-xs font-light tracking-normal text-white/40">
          {WORK_SECTION.range}
        </span>
      </Container>

      <MobileStageIris prefersReducedMotion={prefersReducedMotion} />

      {!prefersReducedMotion && (
        <div
          ref={desktopPinRef}
          className="hidden md:block h-screen w-full p-3 md:p-4 bg-[#07080A]"
        >
          <div
            ref={stageFrameRef}
            onPointerEnter={handleStageFramePointerEnter}
            className="relative h-full w-full overflow-hidden rounded-[24px] bg-[#07080A]"
          >
            {PROJECTS.map((project, idx) => (
              <div
                key={project.index}
                ref={(el) => {
                  stageLayerRefs.current[idx] = el;
                }}
                style={{ zIndex: idx + 1 }}
                className="absolute inset-0 overflow-hidden"
              >
                {/* Separate parallax and hover wrappers prevent ScrollTrigger from overwriting hover scale. */}
                <div
                  ref={(el) => {
                    stageParallaxRefs.current[idx] = el;
                  }}
                  className="absolute inset-0"
                >
                  <div
                    ref={(el) => {
                      stageHoverRefs.current[idx] = el;
                    }}
                    className="relative h-full w-full"
                  >
                    <Image
                      src={project.stageImage}
                      alt=""
                      fill
                      sizes="100vw"
                      priority={idx === 0}
                      className="object-cover"
                    />
                  </div>
                </div>

                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#07080A]/65 via-transparent to-[#07080A]/25"
                />

                <div
                  ref={(el) => {
                    stageVeilRefs.current[idx] = el;
                  }}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[#07080A] opacity-0"
                />
              </div>
            ))}

            {/* Right-Edge Interactive Chapter Rail */}
            <div className="absolute start-5 md:start-7 top-1/2 -translate-y-1/2 z-30 flex flex-col items-center gap-3 rounded-full bg-[#07080A]/60 backdrop-blur-md border border-white/10 px-2.5 py-3.5">
              <span className="text-[11px] font-medium text-white tabular-nums tracking-normal">
                {activeProject.index}
              </span>

              <nav
                aria-label={WORK_UI.chapterAriaLabel}
                className="flex flex-col items-center gap-2"
              >
                {PROJECTS.map((project, idx) => {
                  const isActive = activeIndex === idx;
                  return (
                    <button
                      key={project.index}
                      type="button"
                      onClick={() => handleChapterClick(idx)}
                      aria-label={`${WORK_UI.jumpToProjectPrefix} ${project.title}`}
                      aria-current={isActive ? "step" : undefined}
                      className="group py-0.5 px-1.5 flex items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white"
                    >
                      <span
                        style={
                          isActive
                            ? { backgroundColor: project.accentColor }
                            : undefined
                        }
                        className={cn(
                          "block w-[2px] rounded-full transition-all duration-300",
                          isActive
                            ? "h-7"
                            : "h-2.5 bg-white/30 group-hover:bg-white/65"
                        )}
                      />
                    </button>
                  );
                })}
              </nav>

              <span className="text-[11px] font-light text-white/40 tabular-nums tracking-normal">
                {PROJECTS[PROJECTS.length - 1]?.index}
              </span>
            </div>

            {/* Stationary Carved Bay (locked above all 4 stages) */}
            <div
              ref={bayShellRef}
              className="absolute -bottom-[1px] end-6 md:end-10 z-30 pt-3 px-3 pb-[1px] rounded-t-[24px] bg-[#07080A]"
            >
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
                href={activeProject.href}
                aria-label={activeProject.title}
                onPointerEnter={handleCardPointerEnter}
                onPointerLeave={handleCardPointerLeave}
                className="group relative block overflow-hidden rounded-xl w-[285px] md:w-[320px] aspect-[16/10] bg-[#07080A] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#07080A]"
              >
                <span className="sr-only">{activeProject.title}</span>

                <div
                  ref={ambientLayerRef}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-[5] will-change-[opacity]"
                >
                  {PROJECTS.map((project, idx) => (
                    <div
                      key={project.index}
                      className={cn(
                        "absolute inset-0 transition-opacity duration-500",
                        activeIndex === idx ? "opacity-100" : "opacity-0"
                      )}
                      style={{
                        background: `radial-gradient(circle at 50% 54%, ${project.accentColor}1A 0%, ${project.accentColor}08 38%, transparent 70%)`,
                      }}
                    />
                  ))}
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
                    style={{ color: activeProject.accentColor }}
                    className={cn(
                      mrDafoe.className,
                      "inline-block -rotate-6 text-[54px] sm:text-[62px] md:text-[68px] leading-[0.95] tracking-normal select-none px-3 py-2 will-change-[clip-path,opacity]"
                    )}
                  >
                    {activeProject.signature}
                  </span>
                </div>

                {canHover && (
                  <>
                    <div
                      ref={apertureLayerRef}
                      style={{ clipPath: RESTING_APERTURE_CLIP }}
                      className="pointer-events-none absolute inset-0 z-20 overflow-hidden rounded-xl will-change-[clip-path]"
                    >
                      {PROJECTS.map((project, idx) =>
                        project.previewVideo ? (
                          <video
                            key={project.index}
                            ref={(el) => {
                              videoRefs.current[idx] = el;
                            }}
                            muted
                            loop
                            playsInline
                            preload={project.previewPoster ? "none" : "metadata"}
                            poster={project.previewPoster}
                            aria-hidden="true"
                            onLoadedMetadata={(event) => {
                              if (!project.previewPoster) {
                                event.currentTarget.currentTime = 0.1;
                              }
                            }}
                            className={cn(
                              "absolute inset-0 h-full w-full object-cover will-change-transform transition-opacity duration-200",
                              activeIndex === idx
                                ? "opacity-100"
                                : "opacity-0 pointer-events-none"
                            )}
                          >
                            {project.previewVideo.webm && (
                              <source
                                src={project.previewVideo.webm}
                                type="video/webm"
                              />
                            )}
                            <source
                              src={project.previewVideo.mp4}
                              type="video/mp4"
                            />
                          </video>
                        ) : null
                      )}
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
          </div>
        </div>
      )}
    </section>
  );
}
