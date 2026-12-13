"use client";

/**
 * @module src/components/ShowreelSection
 * @purpose Renders the #showreel section between #work and #contact with a scrubbed Arabic particle-dissolve reveal and press-and-hold 0.25x slow-motion 3D reel.
 * @deps react, lenis/react, @/src/content/showreel, @/src/lib/cn, @/src/lib/gsap
 * @invariants Never split Arabic characters in the DOM; use logical RTL utilities except physical coordinates required by cursor/canvas positioning; clean up GSAP via gsap.context().
 */
import {
  type PointerEvent as ReactPointerEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { ArrowDownLeft } from "@phosphor-icons/react";
import { useLenis } from "lenis/react";
import { SHOWREEL_CONTENT } from "@/src/content/showreel";
import { cn } from "@/src/lib/cn";
import { gsap, ScrollTrigger } from "@/src/lib/gsap";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

interface Particle {
  readonly tx: number;
  readonly ty: number;
  readonly sx: number;
  readonly sy: number;
  readonly ex: number;
  readonly ey: number;
  readonly size: number;
  readonly normX: number;
  readonly violetMix: number;
}

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));
const easeOutCubic = (t: number): number => 1 - Math.pow(1 - t, 3);
const easeInCubic = (t: number): number => t * t * t;

function samplePhraseParticles(
  width: number,
  height: number,
  isMobile: boolean
): Particle[] {
  if (width <= 0 || height <= 0) return [];

  const offscreen = document.createElement("canvas");
  offscreen.width = Math.floor(width);
  offscreen.height = Math.floor(height);
  const ctx = offscreen.getContext("2d", { willReadFrequently: true });
  if (!ctx) return [];

  const computedFont =
    window.getComputedStyle(document.body).fontFamily ||
    "'Readex Pro', sans-serif";
  const fontSize = isMobile
    ? Math.min(Math.max(width * 0.095, 28), 46)
    : Math.min(Math.max(width * 0.068, 36), 86);

  ctx.clearRect(0, 0, offscreen.width, offscreen.height);
  ctx.font = `700 ${fontSize}px ${computedFont}`;
  ctx.direction = "rtl";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#FFFFFF";
  ctx.fillText(SHOWREEL_CONTENT.phrase, offscreen.width / 2, offscreen.height / 2);

  const { data } = ctx.getImageData(0, 0, offscreen.width, offscreen.height);
  const opaqueCoords: Array<{ x: number; y: number }> = [];

  // Pre-scan with step=2 to keep sampling fast on high-res viewports.
  for (let y = 0; y < offscreen.height; y += 2) {
    for (let x = 0; x < offscreen.width; x += 2) {
      const alpha = data[(y * offscreen.width + x) * 4 + 3];
      if (alpha > 96) {
        opaqueCoords.push({ x, y });
      }
    }
  }

  if (opaqueCoords.length === 0) return [];

  const targetCount = isMobile ? 850 : 1800;
  const stride = Math.max(1, Math.floor(opaqueCoords.length / targetCount));
  const particles: Particle[] = [];

  for (let i = 0; i < opaqueCoords.length; i += stride) {
    const { x, y } = opaqueCoords[i];
    // Deterministic pseudo-random variance per coordinate so resize stays stable.
    const seed = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
    const rand1 = seed - Math.floor(seed);
    const rand2 = (seed * 1.37) - Math.floor(seed * 1.37);
    const rand3 = (seed * 2.19) - Math.floor(seed * 2.19);

    const sx = (isMobile ? 70 : 120) + rand1 * (isMobile ? 160 : 280);
    const sy = (rand2 - 0.5) * (isMobile ? 90 : 140);
    const ex = -((isMobile ? 110 : 180) + rand1 * (isMobile ? 180 : 320));
    const ey = (rand3 - 0.5) * (isMobile ? 110 : 180);

    particles.push({
      tx: x,
      ty: y,
      sx,
      sy,
      ex,
      ey,
      size: isMobile ? 1.1 + rand2 * 1.0 : 1.25 + rand2 * 1.25,
      normX: clamp01(x / offscreen.width),
      violetMix: 0.45 + rand3 * 0.55,
    });
  }

  return particles;
}

export function ShowreelSection() {
  const lenis = useLenis();
  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const phraseRef = useRef<HTMLHeadingElement | null>(null);
  const videoStageRef = useRef<HTMLDivElement | null>(null);
  const videoScaleRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const cursorPillRef = useRef<HTMLDivElement | null>(null);

  const particlesRef = useRef<Particle[]>([]);
  const progressRef = useRef(0);
  const hasPlayedOnceRef = useRef(false);
  const rateTweenRef = useRef<gsap.core.Tween | null>(null);

  const [isMobileViewport, setIsMobileViewport] = useState<boolean | null>(null);
  const [isFinePointer, setIsFinePointer] = useState(false);
  const [isHolding, setIsHolding] = useState(false);
  const [hasUsedHold, setHasUsedHold] = useState(false);
  const [isCursorInside, setIsCursorInside] = useState(false);

  // Detect mobile vs desktop & pointer capability cleanly on client.
  useEffect(() => {
    const mobileQuery = window.matchMedia("(max-width: 768px)");
    const pointerQuery = window.matchMedia("(pointer: fine)");

    const syncMedia = () => {
      setIsMobileViewport(mobileQuery.matches);
      setIsFinePointer(pointerQuery.matches);
    };

    syncMedia();
    mobileQuery.addEventListener("change", syncMedia);
    pointerQuery.addEventListener("change", syncMedia);

    return () => {
      mobileQuery.removeEventListener("change", syncMedia);
      pointerQuery.removeEventListener("change", syncMedia);
    };
  }, []);

  const drawParticles = useCallback((progress: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = canvas.width / dpr;
    const height = canvas.height / dpr;

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    if (progress > 0.78) {
      ctx.restore();
      return;
    }

    // Crossfade canvas out during "The Breath" (0.30..0.48) so crisp <h2> takes over.
    let layerAlpha = 1;
    if (progress > 0.30 && progress < 0.48) {
      if (progress <= 0.35) {
        layerAlpha = 1 - clamp01((progress - 0.30) / 0.05);
      } else if (progress >= 0.43) {
        layerAlpha = clamp01((progress - 0.43) / 0.05);
      } else {
        layerAlpha = 0;
      }
    }

    if (layerAlpha <= 0.01) {
      ctx.restore();
      return;
    }

    const particles = particlesRef.current;
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      let x = p.tx;
      let y = p.ty;
      let alpha = 1;
      let violetT = 0;

      if (progress <= 0.30) {
        // 0.00 - 0.30: RTL directional breeze coalesce
        const delay = (1 - p.normX) * 0.14;
        const localT = clamp01((progress - delay) / 0.16);
        const eased = easeOutCubic(localT);
        x = p.tx + p.sx * (1 - eased);
        y = p.ty + p.sy * (1 - eased);
        alpha = eased;
      } else if (progress >= 0.48) {
        // 0.48 - 0.78: RTL directional sweep disperse + #F3F4F6 -> #C084FC shift
        const delay = (1 - p.normX) * 0.12;
        const localT = clamp01((progress - 0.48 - delay) / 0.18);
        const eased = easeInCubic(localT);
        x = p.tx + p.ex * eased;
        y = p.ty + p.ey * eased;
        alpha = 1 - eased;
        violetT = eased * p.violetMix;
      }

      const finalAlpha = alpha * layerAlpha;
      if (finalAlpha <= 0.02) continue;

      const r = Math.round(243 + (192 - 243) * violetT);
      const g = Math.round(244 + (132 - 244) * violetT);
      const b = Math.round(246 + (252 - 246) * violetT);

      ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${finalAlpha.toFixed(3)})`;
      ctx.fillRect(x, y, p.size, p.size);
    }

    ctx.restore();
  }, []);

  // Build & re-sample particle field after fonts load and on debounced resize.
  useEffect(() => {
    if (isMobileViewport === null) return;
    let cancelled = false;
    let resizeTimer: number | null = null;

    const rebuildParticles = async () => {
      await document.fonts.ready;
      if (cancelled) return;

      const stage = stageRef.current;
      const canvas = canvasRef.current;
      if (!stage || !canvas) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = stage.clientWidth;
      const h = stage.clientHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);

      particlesRef.current = samplePhraseParticles(w, h, isMobileViewport);
      drawParticles(progressRef.current);
    };

    void rebuildParticles();

    const handleResize = () => {
      if (resizeTimer !== null) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        void rebuildParticles();
      }, 180);
    };

    window.addEventListener("resize", handleResize);
    return () => {
      cancelled = true;
      if (resizeTimer !== null) window.clearTimeout(resizeTimer);
      window.removeEventListener("resize", handleResize);
    };
  }, [drawParticles, isMobileViewport]);

  // Single pinned ScrollTrigger sequence (scrub: 0.6, runway ~200vh).
  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const phrase = phraseRef.current;
    const videoStage = videoStageRef.current;
    if (!section || !stage || !phrase || !videoStage) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const ctx = gsap.context(() => {
      if (reducedMotion) {
        gsap.set(phrase, { opacity: 1 });
        gsap.set(videoStage, { opacity: 0, scale: 1, filter: "blur(0px)" });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: "+=140%",
            pin: true,
            scrub: 0.4,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              if (self.progress >= 0.55 && !hasPlayedOnceRef.current) {
                hasPlayedOnceRef.current = true;
                videoRef.current?.play().catch(() => {});
              }
            },
          },
        });

        tl.to(phrase, { opacity: 0, duration: 0.3 }, 0.35).to(
          videoStage,
          { opacity: 1, duration: 0.4 },
          0.5
        );
        return;
      }

      gsap.set(phrase, { opacity: 0 });
      gsap.set(videoStage, {
        opacity: 0,
        scale: 0.92,
        filter: "blur(12px)",
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "+=200%",
          pin: true,
          scrub: 0.6,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            progressRef.current = self.progress;
            drawParticles(self.progress);

            if (self.progress >= 0.62 && !hasPlayedOnceRef.current) {
              hasPlayedOnceRef.current = true;
              const video = videoRef.current;
              if (video) {
                if (video.readyState === 0) video.load();
                video.play().catch(() => {});
              }
            }
          },
        },
      });

      // 0.30 - 0.48: "The Breath" crisp <h2> crossfade
      tl.fromTo(
        phrase,
        { opacity: 0 },
        { opacity: 1, duration: 0.05, ease: "none" },
        0.30
      )
        .to(phrase, { opacity: 0, duration: 0.05, ease: "none" }, 0.43)
        // 0.60 - 1.00: Overlapping Reel Bloom
        .fromTo(
          videoStage,
          { scale: 0.92, opacity: 0, filter: "blur(12px)" },
          {
            scale: 1,
            opacity: 1,
            filter: "blur(0px)",
            duration: 0.4,
            ease: "power2.out",
          },
          0.60
        );
    }, sectionRef);

    return () => {
      ctx.revert();
    };
  }, [drawParticles]);

  // Lazy-load & play/pause video via IntersectionObserver.
  useEffect(() => {
    const section = sectionRef.current;
    const video = videoRef.current;
    if (!section || !video || isMobileViewport === null) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;

        if (entry.isIntersecting) {
          if (video.readyState === 0) {
            video.load();
          }
          if (progressRef.current >= 0.6 || hasPlayedOnceRef.current) {
            video.play().catch(() => {});
          }
        } else {
          video.pause();
        }
      },
      { rootMargin: "350px 0px" }
    );

    observer.observe(section);
    return () => {
      observer.disconnect();
    };
  }, [isMobileViewport]);

  // Press-and-hold 0.25x slow-motion handlers.
  const startSlowMo = useCallback(() => {
    const video = videoRef.current;
    const scaleWrap = videoScaleRef.current;
    if (!video || !scaleWrap) return;

    setIsHolding(true);
    setHasUsedHold(true);

    const clarityWindow = window as Window & {
      clarity?: (command: string, eventName: string) => void;
    };
    clarityWindow.clarity?.("event", "reel_slowmo_hold");

    rateTweenRef.current?.kill();
    rateTweenRef.current = gsap.to(video, {
      playbackRate: 0.25,
      duration: 0.35,
      ease: "power2.out",
      overwrite: true,
    });

    gsap.to(scaleWrap, {
      scale: 1.03,
      duration: 0.35,
      ease: "power2.out",
      overwrite: true,
    });
  }, []);

  const stopSlowMo = useCallback(() => {
    const video = videoRef.current;
    const scaleWrap = videoScaleRef.current;
    setIsHolding(false);
    if (!video || !scaleWrap) return;

    rateTweenRef.current?.kill();
    rateTweenRef.current = gsap.to(video, {
      playbackRate: 1.0,
      duration: 0.35,
      ease: "power2.out",
      overwrite: true,
    });

    gsap.to(scaleWrap, {
      scale: 1,
      duration: 0.35,
      ease: "power2.out",
      overwrite: true,
    });
  }, []);

  const handleVideoPointerMove = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      if (!isFinePointer || !cursorPillRef.current || !videoStageRef.current) {
        return;
      }
      const rect = videoStageRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      cursorPillRef.current.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -135%)`;
    },
    [isFinePointer]
  );

  const handleBridgeClick = () => {
    if (lenis) {
      lenis.scrollTo("#contact", {
        duration: 1.35,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      });
      return;
    }
    document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      id="showreel"
      ref={sectionRef}
      dir="rtl"
      aria-label={SHOWREEL_CONTENT.sectionAriaLabel}
      className="relative z-10 h-screen w-full overflow-hidden bg-[#07080A] text-[#F3F4F6] flex flex-col justify-between px-4 sm:px-6 md:px-10 py-6 sm:py-8"
    >
      {/* Top editorial hairline & eyebrow */}
      <header className="relative z-20 mx-auto w-full max-w-6xl">
        <div className="h-px w-full bg-gradient-to-r from-transparent via-white/15 to-transparent mb-4" />
        <p className="text-xs sm:text-sm font-medium text-white/55 text-start">
          {SHOWREEL_CONTENT.eyebrow}
        </p>
      </header>

      {/* Center pinned stage: Particle Canvas + Crisp <h2> + Overlapping Video Bloom */}
      <div
        ref={stageRef}
        className="relative flex-1 w-full max-w-6xl mx-auto flex items-center justify-center my-3"
      >
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full z-10"
        />

        <h2
          ref={phraseRef}
          className="pointer-events-none relative z-10 text-center font-bold text-[#F3F4F6] text-[clamp(2rem,6.5vw,5.25rem)] leading-[1.2] px-4 select-none"
        >
          {SHOWREEL_CONTENT.phrase}
        </h2>

        {/* Video Stage */}
        <div
          ref={videoStageRef}
          onPointerDown={startSlowMo}
          onPointerUp={stopSlowMo}
          onPointerLeave={() => {
            setIsCursorInside(false);
            stopSlowMo();
          }}
          onPointerEnter={() => setIsCursorInside(true)}
          onPointerCancel={stopSlowMo}
          onPointerMove={handleVideoPointerMove}
          onContextMenu={(e) => e.preventDefault()}
          style={{ touchAction: "pan-y" }}
          className={cn(
            "absolute z-20 overflow-hidden rounded-[22px] sm:rounded-[28px] bg-[#07080A] ring-1 ring-inset ring-white/10 shadow-[0_32px_90px_rgba(0,0,0,0.75)] select-none",
            isFinePointer ? "cursor-none" : "cursor-pointer",
            isMobileViewport
              ? "w-full max-w-[400px] aspect-[4/5]"
              : "w-full max-w-5xl aspect-video"
          )}
        >
          <div ref={videoScaleRef} className="h-full w-full">
            {isMobileViewport !== null && (
              <video
                ref={videoRef}
                aria-label={SHOWREEL_CONTENT.videoAriaLabel}
                className="h-full w-full object-cover"
                preload="none"
                muted
                loop
                playsInline
                poster="/videos/reel-poster.jpg"
              >
                {isMobileViewport ? (
                  <>
                    <source src="/videos/reel-mobile.webm" type="video/webm" />
                    <source src="/videos/reel-mobile.mp4" type="video/mp4" />
                  </>
                ) : (
                  <>
                    <source src="/videos/reel-desktop.webm" type="video/webm" />
                    <source src="/videos/reel-desktop.mp4" type="video/mp4" />
                  </>
                )}
              </video>
            )}
          </div>

          {/* Desktop floating cursor pill (pointer: fine) */}
          {isFinePointer && (
            <div
              ref={cursorPillRef}
              aria-hidden="true"
              className={cn(
                "pointer-events-none absolute top-0 left-0 z-30 flex items-center gap-2 rounded-full border border-white/15 bg-[#07080A]/75 px-3.5 py-1.5 text-xs font-medium text-[#F3F4F6] backdrop-blur-md transition-opacity duration-200",
                isCursorInside ? "opacity-100" : "opacity-0"
              )}
            >
              <span
                className={cn(
                  "h-1.5 w-1.5 rounded-full transition-colors duration-200",
                  isHolding ? "bg-[#C084FC]" : "bg-white/60"
                )}
              />
              <span dir={isHolding ? "ltr" : "rtl"}>
                {isHolding
                  ? SHOWREEL_CONTENT.slowMoLabel
                  : SHOWREEL_CONTENT.holdCue}
              </span>
            </div>
          )}

          {/* Touch bottom-corner glass pill */}
          {!isFinePointer && (
            <div
              aria-hidden="true"
              className={cn(
                "pointer-events-none absolute bottom-4 start-4 z-30 flex items-center gap-2 rounded-full border border-white/15 bg-[#07080A]/70 px-3 py-1.5 text-[11px] font-medium text-[#F3F4F6] backdrop-blur-md transition-opacity duration-300",
                hasUsedHold && !isHolding ? "opacity-45" : "opacity-95"
              )}
            >
              <span
                className={cn(
                  "h-1.5 w-1.5 rounded-full",
                  isHolding ? "bg-[#C084FC]" : "bg-white/60"
                )}
              />
              <span dir={isHolding ? "ltr" : "rtl"}>
                {isHolding
                  ? SHOWREEL_CONTENT.slowMoLabel
                  : SHOWREEL_CONTENT.holdCue}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Bottom bridge CTA to #contact */}
      <footer className="relative z-20 mx-auto w-full max-w-6xl flex justify-center">
        <button
          type="button"
          onClick={handleBridgeClick}
          className="group inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-xs sm:text-sm font-medium text-white/70 hover:text-white hover:border-white/25 transition-colors cursor-pointer"
        >
          <span>{SHOWREEL_CONTENT.bridgeCta}</span>
          <ArrowDownLeft
            size={15}
            weight="bold"
            className="transition-transform duration-300 group-hover:-translate-x-0.5 group-hover:translate-y-0.5"
          />
        </button>
      </footer>
    </section>
  );
}
