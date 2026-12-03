/**
 * @module src/lib/fonts
 * @purpose Configures the primary Arabic UI and display font (Readex Pro) via next/font/google.
 * @deps next/font/google
 * @invariants Never apply letter-spacing to Arabic fonts; keep --font-sans synced with globals.css.
 */
import { Readex_Pro } from "next/font/google";

export const readexPro = Readex_Pro({
  weight: ["300", "400", "500", "600"],
  subsets: ["arabic"],
  variable: "--font-sans",
  display: "swap",
});

export const fontVariables = readexPro.variable;
