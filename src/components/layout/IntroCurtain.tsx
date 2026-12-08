"use client";

/**
 * @module src/components/layout/IntroCurtain
 * @purpose Orchestrates the pure-white cinema preloader with settled SVG part entrance, optical-inversion FLIP BrandLogo ascent, and guaranteed exit safety.
 * @deps react, lenis/react, @/src/lib/gsap, @/src/components/providers/IntroContext, @/src/components/ui/BrandLogo
 * @invariants SSR-visible on frame 1; never apply force3D to SVG child paths; settle 2 rAF + 120ms before entrance; unlock Lenis and refresh ScrollTrigger on completion.
 */
import { useEffect, useRef, useState } from "react";
import { useLenis } from "lenis/react";
import { useIntro } from "@/src/components/providers/IntroContext";
import { BrandLogo } from "@/src/components/ui/BrandLogo";
import { gsap, ScrollTrigger } from "@/src/lib/gsap";

const SETTLE_DELAY_MS = 120;
const MIN_HOLD_MS = 1050;
const POSTER_FALLBACK_MS = 1400;
const HARD_SAFETY_MS = 2400;

export function IntroCurtain() {
  const {
    phase,
    posterReady,
    headerWordmarkRef,
    advancePhase,
    unlockScroll,
  } = useIntro();
  const lenis = useLenis();

  const curtainRef = useRef<HTMLDivElement | null>(null);
  const flyingWrapperRef = useRef<HTMLDivElement | null>(null);
  const flyingNameRef = useRef<HTMLSpanElement | null>(null);
  const entranceTlRef = useRef<gsap.core.Timeline | null>(null);
  const exitTlRef = useRef<gsap.core.Timeline | null>(null);
  const lenisRef = useRef(lenis);
  const hasExitedRef = useRef(false);

  const [fontsReady, setFontsReady] = useState(false);
  const [minHoldDone, setMinHoldDone] = useState(false);
  const [posterTimedOut, setPosterTimedOut] = useState(false);
  const [safetyTimedOut, setSafetyTimedOut] = useState(false);

  useEffect(() => {
    lenisRef.current = lenis;
  }, [lenis]);

  // 1. Wait 2 animation frames + 120ms settle before animating SVG parts, alongside readiness timers.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const frameId = window.requestAnimationFrame(() => {
        unlockScroll();
        lenisRef.current?.start();
        ScrollTrigger.refresh();
        advancePhase("complete");
      });
      return () => window.cancelAnimationFrame(frameId);
    }

    let active = true;
    let rafOneId = 0;
    let rafTwoId = 0;
    let settleTimerId = 0;

    const minHoldTimer = window.setTimeout(() => {
      if (active) setMinHoldDone(true);
    }, MIN_HOLD_MS);

    const posterFallbackTimer = window.setTimeout(() => {
      if (active) setPosterTimedOut(true);
    }, POSTER_FALLBACK_MS);

    const safetyTimer = window.setTimeout(() => {
      if (active) setSafetyTimedOut(true);
    }, HARD_SAFETY_MS);

    if (document.fonts?.ready) {
      document.fonts.ready
        .then(() => {
          if (active) setFontsReady(true);
        })
        .catch(() => {
          if (active) setFontsReady(true);
        });
    } else {
      window.requestAnimationFrame(() => {
        if (active) setFontsReady(true);
      });
    }

    const flyingNameEl = flyingNameRef.current;
    if (flyingNameEl) {
      const hookEl = flyingNameEl.querySelector<SVGElement>(
        '[data-logo-part="hook"]'
      );
      const barMidEl = flyingNameEl.querySelector<SVGElement>(
        '[data-logo-part="bar-mid"]'
      );
      const barLowEl = flyingNameEl.querySelector<SVGElement>(
        '[data-logo-part="bar-low"]'
      );
      const dotEl = flyingNameEl.querySelector<SVGElement>(
        '[data-logo-part="dot"]'
      );

      const parts = [hookEl, barMidEl, barLowEl, dotEl].filter(
        (el): el is SVGElement => el !== null
      );

      if (parts.length > 0) {
        // Keep SVG child paths out of GPU layer promotion (no force3D) to avoid Firefox SVG thrashing.
        gsap.set(parts, {
          opacity: 0,
          y: 10,
        });
      }
      gsap.set(flyingNameEl, { opacity: 1 });

      rafOneId = window.requestAnimationFrame(() => {
        if (!active) return;
        rafTwoId = window.requestAnimationFrame(() => {
          if (!active) return;
          settleTimerId = window.setTimeout(() => {
            if (!active || hasExitedRef.current || parts.length === 0) return;

            const entranceTl = gsap.timeline();
            entranceTlRef.current = entranceTl;

            entranceTl.to(parts, {
              opacity: 1,
              y: 0,
              duration: 0.58,
              stagger: 0.08,
              ease: "power3.out",
            });
          }, SETTLE_DELAY_MS);
        });
      });
    }

    return () => {
      active = false;
      window.cancelAnimationFrame(rafOneId);
      window.cancelAnimationFrame(rafTwoId);
      window.clearTimeout(settleTimerId);
      window.clearTimeout(minHoldTimer);
      window.clearTimeout(posterFallbackTimer);
      window.clearTimeout(safetyTimer);
      entranceTlRef.current?.kill();
      entranceTlRef.current = null;
      exitTlRef.current?.kill();
      exitTlRef.current = null;
      hasExitedRef.current = false;
    };
  }, [advancePhase, unlockScroll]);

  const isGateReady =
    safetyTimedOut ||
    (fontsReady && minHoldDone && (posterReady || posterTimedOut));

  // 2. Smooth power4.inOut FLIP ascent + white curtain lift once ready (never depends on phase).
  useEffect(() => {
    if (!isGateReady || hasExitedRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const curtainEl = curtainRef.current;
    const flyingWrapperEl = flyingWrapperRef.current;
    const flyingNameEl = flyingNameRef.current;
    const headerWordmarkEl = headerWordmarkRef.current;

    if (!curtainEl || !flyingWrapperEl || !flyingNameEl) {
      hasExitedRef.current = true;
      const frameId = window.requestAnimationFrame(() => {
        unlockScroll();
        lenisRef.current?.start();
        ScrollTrigger.refresh();
        advancePhase("complete");
      });
      return () => window.cancelAnimationFrame(frameId);
    }

    hasExitedRef.current = true;
    entranceTlRef.current?.progress(1);

    const startRect = flyingNameEl.getBoundingClientRect();
    const targetRect = headerWordmarkEl?.getBoundingClientRect();
    const hasValidRects =
      !!targetRect &&
      startRect.height > 4 &&
      targetRect.height > 4 &&
      Number.isFinite(targetRect.left) &&
      Number.isFinite(targetRect.top);

    const scale = hasValidRects
      ? Math.min(Math.max(targetRect.height / startRect.height, 0.25), 2)
      : 0.5;
    const deltaX = hasValidRects
      ? targetRect.left +
        targetRect.width / 2 -
        (startRect.left + startRect.width / 2)
      : 0;
    const deltaY = hasValidRects
      ? targetRect.top +
        targetRect.height / 2 -
        (startRect.top + startRect.height / 2)
      : -window.innerHeight * 0.42;

    // Promote only HTML wrappers right as the FLIP flight begins.
    gsap.set([curtainEl, flyingNameEl], { willChange: "transform" });

    const exitTl = gsap.timeline();
    exitTlRef.current = exitTl;

    // Beat 1 — Curtain Lift & Logo FLIP Ascent (0.00s -> 0.98s)
    exitTl
      .call(() => advancePhase("curtain"), undefined, 0)
      .to(
        flyingNameEl,
        {
          x: deltaX,
          y: deltaY,
          scale,
          duration: 0.95,
          ease: "power4.inOut",
          force3D: true,
        },
        0
      )
      .to(
        curtainEl,
        {
          yPercent: -100,
          duration: 0.95,
          ease: "power4.inOut",
          force3D: true,
          onComplete: () => {
            gsap.set([curtainEl, flyingNameEl], { clearProps: "willChange" });
          },
        },
        0.03
      )
      // Beat 2 — Pixel Handoff & Black Cinema Pause
      .call(
        () => {
          advancePhase("black");
          curtainEl.style.display = "none";
          flyingWrapperEl.style.display = "none";
        },
        undefined,
        0.98
      )
      // Beat 3 — Interface & Arabic Copy Reveal
      .call(
        () => {
          advancePhase("copy");
        },
        undefined,
        1.1
      )
      // Beat 4 — Alley Video Emerges & Scroll Unlocks
      .call(
        () => {
          advancePhase("video");
          unlockScroll();
          lenisRef.current?.start();
          ScrollTrigger.refresh();
        },
        undefined,
        1.32
      )
      // Complete
      .call(
        () => {
          advancePhase("complete");
        },
        undefined,
        1.6
      );
  }, [isGateReady, headerWordmarkRef, advancePhase, unlockScroll]);

  if (phase === "complete") return null;

  return (
    <>
      <div
        ref={curtainRef}
        aria-hidden="true"
        className="fixed inset-0 z-[85] bg-white pointer-events-auto flex items-center justify-center"
      >
        <div className="relative flex flex-col items-center">
          <BrandLogo className="invisible h-16 sm:h-20 w-auto" />
          {/* Reserved slot for future loading animation */}
          <div
            data-loader-slot
            className="absolute top-full mt-6 h-6 flex items-center justify-center"
            aria-hidden="true"
          />
        </div>
      </div>

      <div
        ref={flyingWrapperRef}
        aria-hidden="true"
        className="fixed inset-0 z-[90] pointer-events-none flex flex-col items-center justify-center mix-blend-difference"
      >
        <span
          ref={flyingNameRef}
          className="inline-flex items-center justify-center text-white opacity-0 select-none"
        >
          <BrandLogo className="h-16 sm:h-20 w-auto" />
        </span>
      </div>
    </>
  );
}
