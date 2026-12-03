"use client";

/**
 * @module src/components/layout/IntroCurtain
 * @purpose Orchestrates the pure-white cinema preloader, optical-inversion FLIP name ascent, and 4-beat entrance timeline.
 * @deps react, @/src/lib/gsap, @/src/components/providers/IntroContext, @/src/content/site
 * @invariants SSR-visible on frame 1; never persist completion in sessionStorage; remove mix-blend-difference before Beat 3.
 */
import { useEffect, useRef, useState } from "react";
import { useIntro } from "@/src/components/providers/IntroContext";
import { SITE_CONTENT } from "@/src/content/site";
import { gsap } from "@/src/lib/gsap";

const MIN_HOLD_MS = 550;
const POSTER_FALLBACK_MS = 1500;

export function IntroCurtain() {
  const {
    phase,
    posterReady,
    headerWordmarkRef,
    advancePhase,
    unlockScroll,
  } = useIntro();

  const curtainRef = useRef<HTMLDivElement | null>(null);
  const flyingWrapperRef = useRef<HTMLDivElement | null>(null);
  const flyingNameRef = useRef<HTMLSpanElement | null>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const startedRef = useRef(false);

  const [fontsReady, setFontsReady] = useState(false);
  const [minHoldDone, setMinHoldDone] = useState(false);
  const [posterTimedOut, setPosterTimedOut] = useState(false);

  useEffect(() => {
    let active = true;

    const minHoldTimer = window.setTimeout(() => {
      if (active) setMinHoldDone(true);
    }, MIN_HOLD_MS);

    const posterFallbackTimer = window.setTimeout(() => {
      if (active) setPosterTimedOut(true);
    }, POSTER_FALLBACK_MS);

    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (active) setFontsReady(true);
      });
    } else {
      const frameId = window.requestAnimationFrame(() => {
        if (active) setFontsReady(true);
      });
      return () => {
        active = false;
        window.cancelAnimationFrame(frameId);
        window.clearTimeout(minHoldTimer);
        window.clearTimeout(posterFallbackTimer);
        timelineRef.current?.kill();
        timelineRef.current = null;
        startedRef.current = false;
      };
    }

    return () => {
      active = false;
      window.clearTimeout(minHoldTimer);
      window.clearTimeout(posterFallbackTimer);
      timelineRef.current?.kill();
      timelineRef.current = null;
      startedRef.current = false;
    };
  }, []);

  const isGateReady = fontsReady && minHoldDone && (posterReady || posterTimedOut);

  useEffect(() => {
    if (phase === "complete" || !isGateReady || startedRef.current) return;

    const curtainEl = curtainRef.current;
    const flyingWrapperEl = flyingWrapperRef.current;
    const flyingNameEl = flyingNameRef.current;
    const headerWordmarkEl = headerWordmarkRef.current;

    if (!curtainEl || !flyingWrapperEl || !flyingNameEl || !headerWordmarkEl) {
      const frameId = window.requestAnimationFrame(() => {
        advancePhase("complete");
        unlockScroll();
      });
      return () => window.cancelAnimationFrame(frameId);
    }

    startedRef.current = true;

    const startRect = flyingNameEl.getBoundingClientRect();
    const targetRect = headerWordmarkEl.getBoundingClientRect();
    const scale = startRect.height > 0 ? targetRect.height / startRect.height : 1;
    const deltaX =
      targetRect.left +
      targetRect.width / 2 -
      (startRect.left + startRect.width / 2);
    const deltaY =
      targetRect.top +
      targetRect.height / 2 -
      (startRect.top + startRect.height / 2);

    const tl = gsap.timeline();
    timelineRef.current = tl;

    // Beat 1 — Curtain Lift & Name Ascent (0.00s -> 1.10s)
    tl.call(() => advancePhase("curtain"), undefined, 0)
      .to(
        flyingNameEl,
        {
          x: deltaX,
          y: deltaY,
          scale,
          duration: 1.1,
          ease: "expo.inOut",
        },
        0
      )
      .to(
        curtainEl,
        {
          yPercent: -100,
          duration: 1.05,
          ease: "expo.inOut",
        },
        0.05
      );

    // Beat 2 — Pixel Handoff & Black Cinema Pause (1.10s -> 1.25s)
    tl.call(
      () => {
        advancePhase("black");
        // Strip mix-blend-difference before neon alley video emerges.
        curtainEl.style.display = "none";
        flyingWrapperEl.style.display = "none";
      },
      undefined,
      1.1
    );

    // Beat 3 — Interface & Arabic Copy Reveal (1.25s -> 2.05s)
    tl.call(
      () => {
        advancePhase("copy");
      },
      undefined,
      1.25
    );

    // Beat 4 — Alley Video Emerges from Black (1.85s -> 2.95s)
    tl.call(
      () => {
        advancePhase("video");
        unlockScroll();
      },
      undefined,
      1.85
    );

    // Complete (2.95s)
    tl.call(
      () => {
        advancePhase("complete");
      },
      undefined,
      2.95
    );
  }, [phase, isGateReady, headerWordmarkRef, advancePhase, unlockScroll]);

  if (phase === "complete") return null;

  return (
    <>
      <div
        ref={curtainRef}
        aria-hidden="true"
        className="fixed inset-0 z-50 bg-white pointer-events-auto will-change-transform flex items-center justify-center"
      >
        <div className="relative flex flex-col items-center">
          <span className="invisible font-light text-[clamp(2.4rem,5.5vw,4.25rem)] leading-none select-none">
            {SITE_CONTENT.brand}
          </span>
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
        className="fixed inset-0 z-[60] pointer-events-none flex flex-col items-center justify-center mix-blend-difference"
      >
        <span
          ref={flyingNameRef}
          className="inline-block font-light text-[clamp(2.4rem,5.5vw,4.25rem)] leading-none text-white select-none will-change-transform"
        >
          {SITE_CONTENT.brand}
        </span>
      </div>
    </>
  );
}
