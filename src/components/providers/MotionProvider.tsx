"use client";

/**
 * @module src/components/providers/MotionProvider
 * @purpose Wraps the application in strict LazyMotion with domAnimation features.
 * @deps react, motion/react
 * @invariants All descendant Motion components must use `m.*` rather than `motion.*`.
 */
import type { ReactNode } from "react";
import { LazyMotion, domAnimation } from "motion/react";

interface MotionProviderProps {
  readonly children: ReactNode;
}

export function MotionProvider({ children }: MotionProviderProps) {
  return (
    <LazyMotion features={domAnimation} strict>
      {children}
    </LazyMotion>
  );
}
