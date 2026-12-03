/**
 * @module src/components/primitives/GrainOverlay
 * @purpose Renders a pure-CSS SVG film-grain texture overlay without blocking pointer events.
 * @deps @/src/lib/cn
 * @invariants Must remain aria-hidden and pointer-events-none.
 */
import { cn } from "@/src/lib/cn";

interface GrainOverlayProps {
  readonly className?: string;
}

export function GrainOverlay({ className }: GrainOverlayProps) {
  return (
    <div
      aria-hidden="true"
      className={cn("grain-overlay fixed inset-0 z-50", className)}
    />
  );
}
