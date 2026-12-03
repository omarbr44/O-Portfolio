/**
 * @module src/lib/cn
 * @purpose Merges conditional class names with Tailwind CSS conflict resolution.
 * @deps clsx, tailwind-merge
 * @invariants Never bypass twMerge when combining utility classes from props.
 */
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
