/**
 * @module src/components/primitives/Container
 * @purpose Provides a consistent max-width wrapper and responsive horizontal padding.
 * @deps react, @/src/lib/cn
 * @invariants Keep max-w-[1440px] and responsive padding uniform across all sections.
 */
import type { ReactNode } from "react";
import { cn } from "@/src/lib/cn";

type ContainerElement = "div" | "section" | "header" | "footer" | "main";

interface ContainerProps {
  readonly children: ReactNode;
  readonly className?: string;
  readonly as?: ContainerElement;
}

export function Container({
  children,
  className,
  as: Component = "div",
}: ContainerProps) {
  return (
    <Component
      className={cn("max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14", className)}
    >
      {children}
    </Component>
  );
}
