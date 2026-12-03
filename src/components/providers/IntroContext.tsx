"use client";

/**
 * @module src/components/providers/IntroContext
 * @purpose Coordinates the cinema preloader timeline, scroll lock, and staggered Hero/Header reveal phases.
 * @deps react
 * @invariants Never persist intro completion in sessionStorage; unlock immediately under prefers-reduced-motion.
 */
import {
  createContext,
  type ReactNode,
  type RefObject,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

export type IntroPhase =
  | "loading"
  | "curtain"
  | "black"
  | "copy"
  | "video"
  | "complete";

const PHASE_ORDER: Record<IntroPhase, number> = {
  loading: 0,
  curtain: 1,
  black: 2,
  copy: 3,
  video: 4,
  complete: 5,
};

export function hasReachedPhase(
  current: IntroPhase,
  target: IntroPhase
): boolean {
  return PHASE_ORDER[current] >= PHASE_ORDER[target];
}

interface IntroContextValue {
  readonly phase: IntroPhase;
  readonly isScrollLocked: boolean;
  readonly posterReady: boolean;
  readonly headerWordmarkRef: RefObject<HTMLSpanElement | null>;
  readonly markPosterReady: () => void;
  readonly advancePhase: (next: IntroPhase) => void;
  readonly unlockScroll: () => void;
}

const IntroContext = createContext<IntroContextValue | null>(null);

export function IntroProvider({ children }: { readonly children: ReactNode }) {
  const [phase, setPhase] = useState<IntroPhase>("loading");
  const [isScrollLocked, setIsScrollLocked] = useState(true);
  const [posterReady, setPosterReady] = useState(false);
  const headerWordmarkRef = useRef<HTMLSpanElement | null>(null);

  const markPosterReady = useCallback(() => {
    setPosterReady(true);
  }, []);

  const advancePhase = useCallback((next: IntroPhase) => {
    setPhase(next);
  }, []);

  const unlockScroll = useCallback(() => {
    setIsScrollLocked(false);
  }, []);

  useEffect(() => {
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // Defer via rAF so reduced-motion bypass avoids synchronous setState inside useEffect.
    const frameId = window.requestAnimationFrame(() => {
      setPhase("complete");
      setIsScrollLocked(false);
    });

    return () => window.cancelAnimationFrame(frameId);
  }, []);

  return (
    <IntroContext.Provider
      value={{
        phase,
        isScrollLocked,
        posterReady,
        headerWordmarkRef,
        markPosterReady,
        advancePhase,
        unlockScroll,
      }}
    >
      {children}
    </IntroContext.Provider>
  );
}

export function useIntro(): IntroContextValue {
  const context = useContext(IntroContext);
  if (!context) {
    throw new Error("useIntro must be used within an IntroProvider.");
  }
  return context;
}
