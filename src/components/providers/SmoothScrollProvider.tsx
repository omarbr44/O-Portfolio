"use client";

/**
 * @module src/components/providers/SmoothScrollProvider
 * @purpose Synchronizes Lenis momentum smooth scrolling with GSAP's ticker and ScrollTrigger while respecting reduced motion and intro scroll locks.
 * @deps react, lenis/react, @/src/lib/gsap, @/src/components/providers/IntroContext
 * @invariants Maintain a single RAF loop via gsap.ticker with lagSmoothing(0); bypass ReactLenis completely when prefers-reduced-motion is active.
 */
import { type ReactNode, type RefObject, useEffect, useRef, useState } from "react";
import { type LenisRef, ReactLenis, useLenis } from "lenis/react";
import { useIntro } from "@/src/components/providers/IntroContext";
import { gsap, ScrollTrigger } from "@/src/lib/gsap";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const LENIS_OPTIONS = {
  autoRaf: false,
  lerp: 0.052,
  smoothWheel: true,
  wheelMultiplier: 0.9,
  syncTouch: false,
} as const;

function ScrollTriggerSync({
  lenisRef,
  isScrollLocked,
}: {
  readonly lenisRef: RefObject<LenisRef | null>;
  readonly isScrollLocked: boolean;
}) {
  const lenis = useLenis(() => {
    ScrollTrigger.update();
  });

  useEffect(() => {
    const activeLenis = lenisRef.current?.lenis ?? lenis;
    if (!activeLenis) return;

    const update = (time: number) => {
      (lenisRef.current?.lenis ?? activeLenis).raf(time * 1000);
    };

    gsap.ticker.add(update);
    ScrollTrigger.refresh();

    return () => {
      gsap.ticker.remove(update);
    };
  }, [lenis, lenisRef]);

  useEffect(() => {
    const activeLenis = lenisRef.current?.lenis ?? lenis;
    if (!activeLenis) return;

    if (isScrollLocked) {
      // Preserve GSAP lag smoothing during intro so initial hydration spikes never skip preloader frames.
      gsap.ticker.lagSmoothing(500, 33);
      activeLenis.stop();
      document.documentElement.style.overflow = "hidden";
    } else {
      gsap.ticker.lagSmoothing(0);
      document.documentElement.style.overflow = "";
      activeLenis.start();
      activeLenis.resize();
      ScrollTrigger.refresh();
    }

    return () => {
      document.documentElement.style.overflow = "";
      gsap.ticker.lagSmoothing(0);
      activeLenis.start();
    };
  }, [lenis, lenisRef, isScrollLocked]);

  return null;
}

interface SmoothScrollProviderProps {
  readonly children: ReactNode;
}

export function SmoothScrollProvider({ children }: SmoothScrollProviderProps) {
  const lenisRef = useRef<LenisRef | null>(null);
  const { isScrollLocked } = useIntro();
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const reducedMotionQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

    const syncReducedMotion = () => {
      setPrefersReducedMotion(reducedMotionQuery.matches);
    };

    // Defer initial sync so mount never triggers synchronous setState warnings or hydration drift.
    const frameId = window.requestAnimationFrame(syncReducedMotion);
    reducedMotionQuery.addEventListener("change", syncReducedMotion);

    return () => {
      window.cancelAnimationFrame(frameId);
      reducedMotionQuery.removeEventListener("change", syncReducedMotion);
    };
  }, []);

  useEffect(() => {
    if (!prefersReducedMotion) return;

    document.documentElement.style.overflow = isScrollLocked ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [isScrollLocked, prefersReducedMotion]);

  if (prefersReducedMotion) {
    return <>{children}</>;
  }

  return (
    <ReactLenis root ref={lenisRef} autoRaf={false} options={LENIS_OPTIONS}>
      <ScrollTriggerSync lenisRef={lenisRef} isScrollLocked={isScrollLocked} />
      {children}
    </ReactLenis>
  );
}
