/**
 * @module src/lib/motion-tokens
 * @purpose Centralizes immutable timing, easing, and stagger constants for Motion and GSAP.
 * @deps none
 * @invariants Only pair with compositor-safe properties (transform, opacity, clip-path).
 */

export const EASE_EDITORIAL = [0.22, 1, 0.36, 1] as const;

export const GSAP_EASE_EDITORIAL = "power4.out" as const;

export const DURATIONS = {
  fast: 0.35,
  base: 0.75,
  slow: 1.05,
} as const;

export const STAGGERS = {
  tight: 0.08,
  base: 0.12,
} as const;
