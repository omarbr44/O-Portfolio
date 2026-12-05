/**
 * @module src/lib/fonts
 * @purpose Configures Readex Pro (primary Arabic UI/display) and scoped Mr Dafoe signature font.
 * @deps next/font/google
 * @invariants Never apply letter-spacing to Arabic fonts; mrDafoe is strictly scoped to #work signature stamps.
 */
import { Mr_Dafoe, Readex_Pro } from "next/font/google";

export const readexPro = Readex_Pro({
  weight: ["300", "400", "500", "600"],
  subsets: ["arabic"],
  variable: "--font-sans",
  display: "swap",
});

export const mrDafoe = Mr_Dafoe({
  weight: "400",
  subsets: ["latin"],
  display: "swap",
});

export const fontVariables = readexPro.variable;
