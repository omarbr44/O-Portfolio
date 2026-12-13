"use client";

/**
 * @module src/components/ShowreelSection
 * @purpose Renders the #showreel section between #work and #contact with a Retina-aligned global mystery particle coalesce, RTL wind-sweep disperse, and press-and-hold 0.25x slow-motion 3D reel.
 * @deps react, lenis/react, @/src/content/showreel, @/src/lib/cn, @/src/lib/gsap
 * @invariants Never split Arabic characters in the DOM; resolve font metrics from hidden Readex Pro <h2>; use logical RTL utilities except physical coordinates required by cursor/canvas positioning; clean up GSAP via gsap.context().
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
  readonly swirl: number;
  readonly randDelay: number;
  readonly ex: number;
  readonly ey: number;
  readonly size: number;
  readonly normFromRight: number;
  readonly violetMix: number;
}

interface TextMetricsBounds {
  readonly minX: number;
  readonly maxX: number;
}

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));
const easeOutCubic = (t: number): number => 1 - Math.pow(1 - t, 3);
const easeInCubic = (t: number): number => t * t * t;
const smoothstep = (edge0: number, edge1: number, x: number): number => {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
};

function buildTextBitmapAndParticles(
  textCanvas: HTMLCanvasElement,
  measureEl: HTMLElement,
  width: number,
  height: number,
  dpr: number,
  isMobile: boolean
): { particles: Particle[]; bounds: TextMetricsBounds } {
  if (width <= 0 || height <= 0) {
    return { particles: [], bounds: { minX: 0, maxX: width } };
  }

  textCanvas.width = Math.floor(width * dpr);
  textCanvas.height = Math.floor(height * dpr);

  const ctx = textCanvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) {
    return { particles: [], bounds: { minX: 0, maxX: width } };
  }

  const cs = window.getComputedStyle(measureEl);

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, height);
  ctx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
  ctx.direction = "rtl";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#F3F4F6";
  ctx.fillText(SHOWREEL_CONTENT.phrase, width / 2, height / 2);

  const pixelW = textCanvas.width;
  const pixelH = textCanvas.height;
  const { data } = ctx.getImageData(0, 0, pixelW, pixelH);

  const opaqueCoords: Array<{ x: number; y: number }> = [];
  let minX = width;
  let maxX = 0;

  const scanStep = Math.max(2, Math.round(2 * dpr));
  for (let py = 0; py < pixelH; py += scanStep) {
    for (let px = 0; px < pixelW; px += scanStep) {
      const alpha = data[(py * pixelW + px) * 4 + 3];
      if (alpha > 80) {
        const x = px / dpr;
        const y = py / dpr;
        opaqueCoords.push({ x, y });
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
      }
    }
  }

  if (opaqueCoords.length === 0 || maxX <= minX) {
    return { particles: [], bounds: { minX: 0, maxX: width } };
  }

  const targetCount = isMobile ? 850 : 1850;
  const stride = Math.max(1, Math.floor(opaqueCoords.length / targetCount));
  const spanX = Math.max(1, maxX - minX);
  const particles: Particle[] = [];

  for (let i = 0; i < opaqueCoords.length; i += stride) {
    const { x, y } = opaqueCoords[i];
    const seed = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
    const rand1 = seed - Math.floor(seed);
    const rand2 = seed * 1.37 - Math.floor(seed * 1.37);
    const rand3 = seed * 2.19 - Math.floor(seed * 2.19);
    const rand4 = seed * 3.73 - Math.floor(seed * 3.73);

    // Slight organic jitter (±1.2px) breaks rigid grid alignment.
    const tx = x + (rand4 - 0.5) * 2.4;
    const ty = y + (rand2 - 0.5) * 2.4;

    // Wide randomized viewport scatter + subtle swirl & per-particle delay (independent of X).
    const angle = rand1 * Math.PI * 2;
    const radius = (isMobile ? 120 : 210) + rand3 * (isMobile ? 220 : 380);
    const sx = Math.cos(angle) * radius;
    const sy = Math.sin(angle) * radius * 0.72;
    const swirl = (rand2 - 0.5) * (isMobile ? 95 : 165);
    const randDelay = rand4 * 0.08;

    const ex = -((isMobile ? 100 : 170) + rand1 * (isMobile ? 170 : 310));
    const ey = (rand3 - 0.5) * (isMobile ? 105 : 175);

    particles.push({
      tx,
      ty,
      sx,
      sy,
      swirl,
      randDelay,
      ex,
      ey,
      size: 0.9 + rand2 * 1.2,
      normFromRight: clamp01((maxX - tx) / spanX),
      violetMix: 0.45 + rand3 * 0.55,
    });
  }

  return { particles, bounds: { minX, maxX } };
}

export function ShowreelSection() {
  const lenis = useLenis();
  const sectionRef = useRef<HTMLElement | null>(null);
  const bridgeRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const measureRef = useRef<HTMLHeadingElement | null>(null);
  const videoStageRef = useRef<HTMLDivElement | null>(null);
  const videoScaleRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const cursorPillRef = useRef<HTMLDivElement | null>(null);

  const textCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const maskedTextCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const boundsRef = useRef<TextMetricsBounds>({ minX: 0, maxX: 0 });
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

  const drawFrame = useCallback((progress: number) => {
    const canvas = canvasRef.current;
    const textCanvas = textCanvasRef.current;
    const maskedCanvas = maskedTextCanvasRef.current;
    if (!canvas || !textCanvas || !maskedCanvas) return;

    const ctx = canvas.getContext("2d");
    const maskedCtx = maskedCanvas.getContext("2d");
    if (!ctx || !maskedCtx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = canvas.width / dpr;
    const height = canvas.height / dpr;
    const { minX, maxX } = boundsRef.current;
    const feather = Math.max(48, (maxX - minX) * 0.14);

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    if (progress >= 0.78) {
      ctx.restore();
      return;
    }

    // 0.32 -> 0.48: "The Breath" — crisp solid bitmap only, zero particles.
    if (progress >= 0.32 && progress < 0.48) {
      ctx.drawImage(textCanvas, 0, 0, width, height);
      ctx.restore();
      return;
    }

    const particles = particlesRef.current;

    if (progress < 0.32) {
      // Coalesce (0.00 -> 0.32): global swirling dust cloud converging simultaneously,
      // then snapping cleanly into the solid Readex Pro bitmap between 0.25 -> 0.32.
      const solidReveal = smoothstep(0.25, 0.32, progress);
      const particleFadeOut = 1 - solidReveal;

      if (particleFadeOut > 0.01) {
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          const localT = clamp01(
            (progress - p.randDelay) / (0.31 - p.randDelay)
          );
          if (localT <= 0.005) continue;

          const eased = easeOutCubic(localT);
          const swirlOffset = Math.sin(localT * Math.PI) * p.swirl;
          const x = p.tx + p.sx * (1 - eased) + swirlOffset * 0.45;
          const y = p.ty + p.sy * (1 - eased) + swirlOffset;
          const alpha = smoothstep(0, 0.14, localT) * particleFadeOut;

          if (alpha <= 0.02) continue;
          ctx.fillStyle = `rgba(243, 244, 246, ${alpha.toFixed(3)})`;
          ctx.fillRect(x, y, p.size, p.size);
        }
      }

      if (solidReveal > 0.01) {
        const blurPx = (1 - solidReveal) * 3;
        ctx.save();
        ctx.globalAlpha = solidReveal;
        if ("filter" in ctx) {
          ctx.filter = blurPx > 0.05 ? `blur(${blurPx.toFixed(2)}px)` : "none";
        }
        ctx.drawImage(textCanvas, 0, 0, width, height);
        ctx.restore();
      }

      ctx.restore();
      return;
    }

    // Disperse (0.48 -> 0.78): directional RTL gradient erosion + launching dust shifting to violet.
    const erodeT = clamp01((progress - 0.48) / 0.26);
    const waveX = maxX + feather - erodeT * (maxX - minX + feather * 2);

    maskedCtx.save();
    maskedCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    maskedCtx.globalCompositeOperation = "source-over";
    maskedCtx.clearRect(0, 0, width, height);
    maskedCtx.drawImage(textCanvas, 0, 0, width, height);
    maskedCtx.globalCompositeOperation = "destination-in";

    const grad = maskedCtx.createLinearGradient(
      waveX - feather,
      0,
      waveX + feather,
      0
    );
    grad.addColorStop(0, "rgba(255, 255, 255, 1)");
    grad.addColorStop(1, "rgba(255, 255, 255, 0)");
    maskedCtx.fillStyle = grad;
    maskedCtx.fillRect(0, 0, width, height);
    maskedCtx.restore();

    ctx.drawImage(maskedCanvas, 0, 0, width, height);

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const delay = p.normFromRight * 0.16;
      const localT = clamp01((progress - 0.48 - delay) / 0.14);
      if (localT <= 0.01 || localT >= 0.99) continue;

      const eased = easeInCubic(localT);
      const x = p.tx + p.ex * eased;
      const y = p.ty + p.ey * eased;
      const alpha =
        smoothstep(0, 0.18, localT) * (1 - smoothstep(0.65, 1, localT));

      if (alpha <= 0.02) continue;

      const violetT = eased * p.violetMix;
      const r = Math.round(243 + (192 - 243) * violetT);
      const g = Math.round(244 + (132 - 244) * violetT);
      const b = Math.round(246 + (252 - 246) * violetT);

      ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
      ctx.fillRect(x, y, p.size, p.size);
    }

    ctx.restore();
  }, []);

  // Build Retina textCanvas, maskedTextCanvas, and particle field after fonts load & on resize.
  useEffect(() => {
    if (isMobileViewport === null) return;
    let cancelled = false;
    let resizeTimer: number | null = null;

    if (!textCanvasRef.current) {
      textCanvasRef.current = document.createElement("canvas");
    }
    if (!maskedTextCanvasRef.current) {
      maskedTextCanvasRef.current = document.createElement("canvas");
    }

    const rebuildBitmaps = async () => {
      await document.fonts.ready;
      if (cancelled) return;

      const stage = stageRef.current;
      const canvas = canvasRef.current;
      const measureEl = measureRef.current;
      const textCanvas = textCanvasRef.current;
      const maskedCanvas = maskedTextCanvasRef.current;
      if (!stage || !canvas || !measureEl || !textCanvas || !maskedCanvas) {
        return;
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = stage.clientWidth;
      const h = stage.clientHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      maskedCanvas.width = Math.floor(w * dpr);
      maskedCanvas.height = Math.floor(h * dpr);

      const { particles, bounds } = buildTextBitmapAndParticles(
        textCanvas,
        measureEl,
        w,
        h,
        dpr,
        isMobileViewport
      );
      particlesRef.current = particles;
      boundsRef.current = bounds;
      drawFrame(progressRef.current);
    };

    void rebuildBitmaps();

    const handleResize = () => {
      if (resizeTimer !== null) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        void rebuildBitmaps();
      }, 180);
    };

    window.addEventListener("resize", handleResize);
    return () => {
      cancelled = true;
      if (resizeTimer !== null) window.clearTimeout(resizeTimer);
      window.removeEventListener("resize", handleResize);
    };
  }, [drawFrame, isMobileViewport]);

  // Single pinned ScrollTrigger sequence (scrub: 0.6, runway ~200vh).
  useEffect(() => {
    if (isMobileViewport === null) return;
    const section = sectionRef.current;
    const stage = stageRef.current;
    const measureEl = measureRef.current;
    const videoStage = videoStageRef.current;
    const bridgeEl = bridgeRef.current;
    if (!section || !stage || !measureEl || !videoStage || !bridgeEl) {
      return;
    }

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const ctx = gsap.context(() => {
      if (reducedMotion) {
        gsap.set(measureEl, { opacity: 1 });
        gsap.set(bridgeEl, { opacity: 0 });
        gsap.set(videoStage, {
          opacity: 0,
          scale: 1,
          filter: "blur(0px)",
          transformOrigin: "center center",
        });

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

        tl.to(measureEl, { opacity: 0, duration: 0.3 }, 0.35)
          .to(videoStage, { opacity: 1, duration: 0.4 }, 0.5)
          .to(bridgeEl, { opacity: 1, duration: 0.3 }, 0.55);
        return;
      }

      gsap.set(measureEl, { opacity: 0 });
      gsap.set(bridgeEl, { opacity: 0 });
      gsap.set(videoStage, {
        opacity: 0,
        scale: 0.92,
        filter: "blur(12px)",
        transformOrigin: "center center",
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
            drawFrame(self.progress);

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

      // 0.60 - 1.00: Overlapping Reel Bloom + 0.65 - 0.90: Bottom bridge CTA reveal
      tl.fromTo(
        videoStage,
        {
          scale: 0.92,
          opacity: 0,
          filter: "blur(12px)",
          transformOrigin: "center center",
        },
        {
          scale: 1,
          opacity: 1,
          filter: "blur(0px)",
          transformOrigin: "center center",
          duration: 0.4,
          ease: "power2.out",
        },
        0.60
      ).fromTo(
        bridgeEl,
        { opacity: 0 },
        {
          opacity: 1,
          duration: 0.25,
          ease: "power2.out",
        },
        0.65
      );
    }, sectionRef);

    return () => {
      ctx.revert();
    };
  }, [drawFrame, isMobileViewport]);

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
      setIsCursorInside(true);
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
      className="relative z-10 h-[100svh] w-full overflow-hidden bg-[#07080A] text-[#F3F4F6]"
    >
      {/* Particle Canvas + Hidden Font-Measure <h2> */}
      <div
        ref={stageRef}
        className="pointer-events-none absolute inset-0 flex items-center justify-center z-10"
      >
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
        />

        {/* Kept visually hidden except under prefers-reduced-motion; used to resolve exact Next.js Readex Pro font metrics */}
        <h2
          ref={measureRef}
          className="pointer-events-none relative max-w-6xl text-center font-bold text-[#F3F4F6] text-[clamp(2rem,6.5vw,5.25rem)] leading-[1.2] px-4 opacity-0 select-none"
        >
          {SHOWREEL_CONTENT.phrase}
        </h2>
      </div>

      {/* Unified Stage: Mobile (2:3 centered + CTA below) / Desktop (#work exact p-3 md:p-4 inset frame + bottom-center CTA) */}
      <div
        className={cn(
          "absolute inset-0 z-20 flex flex-col items-center justify-center",
          isMobileViewport ? "p-3 pt-20 pb-6 gap-4" : "p-3 md:p-4"
        )}
      >
        <div
          ref={videoStageRef}
          onPointerDown={startSlowMo}
          onPointerUp={stopSlowMo}
          onPointerLeave={() => {
            setIsCursorInside(false);
            stopSlowMo();
          }}
          onPointerCancel={stopSlowMo}
          onPointerMove={handleVideoPointerMove}
          onContextMenu={(e) => e.preventDefault()}
          style={{ touchAction: "pan-y" }}
          className={cn(
            "relative overflow-hidden bg-[#07080A] border border-white/10 shadow-2xl select-none",
            isFinePointer ? "cursor-none" : "cursor-pointer",
            isMobileViewport
              ? "w-full max-w-[440px] max-h-[72svh] aspect-[2/3] rounded-2xl"
              : "w-full h-full rounded-[24px]"
          )}
        >
          <div ref={videoScaleRef} className="h-full w-full">
            {isMobileViewport !== null && (
              <video
                ref={videoRef}
                aria-label={SHOWREEL_CONTENT.videoAriaLabel}
                className="h-full w-full object-cover object-center"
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

          {/* Desktop floating cursor pill (pointer: fine) — hidden until pointermove */}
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
                "md:hidden pointer-events-none absolute bottom-4 start-4 z-30 flex items-center gap-2 rounded-full border border-white/15 bg-[#07080A]/70 px-3 py-1.5 text-[11px] font-medium text-[#F3F4F6] backdrop-blur-md transition-opacity duration-300",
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

          {/* Desktop CTA anchored bottom-center inside the inset frame */}
          {!isMobileViewport && (
            <footer
              ref={bridgeRef}
              className="absolute bottom-6 left-1/2 -translate-x-1/2 z-30 flex justify-center"
            >
              <button
                type="button"
                onClick={handleBridgeClick}
                className="group inline-flex items-center gap-2 rounded-full bg-[#07080A]/75 hover:bg-[#07080A]/90 backdrop-blur-md border border-white/15 px-4 py-2 text-xs sm:text-sm font-medium text-[#F3F4F6] shadow-lg transition-colors cursor-pointer"
              >
                <span>{SHOWREEL_CONTENT.bridgeCta}</span>
                <ArrowDownLeft
                  size={15}
                  weight="bold"
                  className="transition-transform duration-300 group-hover:-translate-x-0.5 group-hover:translate-y-0.5"
                />
              </button>
            </footer>
          )}
        </div>

        {/* Mobile CTA centered directly below the 4:5 card */}
        {isMobileViewport && (
          <footer ref={bridgeRef} className="flex justify-center">
            <button
              type="button"
              onClick={handleBridgeClick}
              className="group inline-flex items-center gap-2 rounded-full bg-[#07080A]/75 hover:bg-[#07080A]/90 backdrop-blur-md border border-white/15 px-4 py-2 text-xs sm:text-sm font-medium text-[#F3F4F6] shadow-lg transition-colors cursor-pointer"
            >
              <span>{SHOWREEL_CONTENT.bridgeCta}</span>
              <ArrowDownLeft
                size={15}
                weight="bold"
                className="transition-transform duration-300 group-hover:-translate-x-0.5 group-hover:translate-y-0.5"
              />
            </button>
          </footer>
        )}
      </div>
    </section>
  );
}
