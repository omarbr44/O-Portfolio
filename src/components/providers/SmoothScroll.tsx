"use client";

/**
 * @module src/components/providers/SmoothScroll
 * @purpose Provides Lenis smooth scrolling synchronized with GSAP's ticker loop and intro scroll locking.
 * @deps react, lenis/react, @/src/lib/gsap, @/src/components/providers/IntroContext
 * @invariants Subscribe to useLenis() so GSAP ticker always binds once Lenis initializes; skip smooth interpolation for reduced motion.
 */
import { type ReactNode, useEffect, useRef } from "react";
import { ReactLenis, useLenis } from "lenis/react";
import { useIntro } from "@/src/components/providers/IntroContext";
import { gsap, ScrollTrigger } from "@/src/lib/gsap";

function LenisGsapBridge({ isScrollLocked }: { readonly isScrollLocked: boolean }) {
  const lenis = useLenis();
  const isDestroyedRef = useRef(false);

  useEffect(() => {
    if (!lenis) return;

    const reducedMotionQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );
    if (reducedMotionQuery.matches) {
      // Tear down Lenis listeners so native instant scrolling applies.
      isDestroyedRef.current = true;
      lenis.destroy();
      return;
    }

    isDestroyedRef.current = false;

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
  }, [lenis]);

  useEffect(() => {
    if (isDestroyedRef.current) return;

    if (isScrollLocked) {
      lenis?.stop();
      document.documentElement.style.overflow = "hidden";
    } else {
      document.documentElement.style.overflow = "";
      lenis?.start();
    }

    return () => {
      document.documentElement.style.overflow = "";
      if (!isDestroyedRef.current) {
        lenis?.start();
      }
    };
  }, [lenis, isScrollLocked]);

  return null;
}

interface SmoothScrollProps {
  readonly children: ReactNode;
}

export function SmoothScroll({ children }: SmoothScrollProps) {
  const { isScrollLocked } = useIntro();

  return (
    <ReactLenis root options={{ autoRaf: false, lerp: 0.09, syncTouch: false }}>
      <LenisGsapBridge isScrollLocked={isScrollLocked} />
      {children}
    </ReactLenis>
  );
}
