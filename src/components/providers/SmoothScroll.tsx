"use client";

/**
 * @module src/components/providers/SmoothScroll
 * @purpose Provides Lenis smooth scrolling synchronized with GSAP's ticker loop.
 * @deps react, lenis/react, @/src/lib/gsap
 * @invariants Maintain a single RAF loop via gsap.ticker; skip smooth interpolation for reduced motion.
 */
import { type ReactNode, useEffect, useRef } from "react";
import { type LenisRef, ReactLenis } from "lenis/react";
import { gsap, ScrollTrigger } from "@/src/lib/gsap";

interface SmoothScrollProps {
  readonly children: ReactNode;
}

export function SmoothScroll({ children }: SmoothScrollProps) {
  const lenisRef = useRef<LenisRef | null>(null);

  useEffect(() => {
    const lenis = lenisRef.current?.lenis;
    if (!lenis) return;

    const reducedMotionQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );
    if (reducedMotionQuery.matches) {
      // Tear down Lenis listeners so native instant scrolling applies.
      lenis.destroy();
      return;
    }

    const updateLenis = (time: number) => {
      lenis.raf(time * 1000);
    };

    const handleScroll = () => {
      ScrollTrigger.update();
    };

    lenis.on("scroll", handleScroll);
    gsap.ticker.add(updateLenis);
    // Disable GSAP lag smoothing so Lenis interpolation stays locked to real frame deltas.
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(updateLenis);
      lenis.off("scroll", handleScroll);
    };
  }, []);

  return (
    <ReactLenis
      root
      options={{ autoRaf: false, lerp: 0.09, syncTouch: false }}
      ref={lenisRef}
    >
      {children}
    </ReactLenis>
  );
}
