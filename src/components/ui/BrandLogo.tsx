/**
 * @module src/components/ui/BrandLogo
 * @purpose Renders the finalized rounded 3-part slanted "ع ب" SVG monogram with GSAP-ready part hooks.
 * @deps @/src/lib/cn
 * @invariants Always use currentColor for mix-blend-difference header compatibility; preserve data-logo-part hooks for preloader animation.
 */
import { cn } from "@/src/lib/cn";

interface BrandLogoProps {
  readonly className?: string;
}

export function BrandLogo({ className }: BrandLogoProps) {
  return (
    <svg
      viewBox="0 0 64 78"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={cn("block", className)}
    >
      <path
        data-logo-part="hook"
        d="M 45 11 L 27.5 21 C 21.5 24.5, 21.5 31.5, 27.5 34.5 L 33 37.5"
        stroke="currentColor"
        strokeWidth={6.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      <path
        data-logo-part="bar-mid"
        d="M 48 27.5 L 14 47"
        stroke="currentColor"
        strokeWidth={6.5}
        strokeLinecap="round"
      />

      <path
        data-logo-part="bar-low"
        d="M 50 43.5 L 16 63"
        stroke="currentColor"
        strokeWidth={6.5}
        strokeLinecap="round"
      />

      <circle
        data-logo-part="dot"
        cx="35"
        cy="69"
        r="3.8"
        fill="currentColor"
      />
    </svg>
  );
}
