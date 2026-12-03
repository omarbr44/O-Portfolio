/**
 * @module src/lib/fonts
 * @purpose Configures Arabic display, UI sans, and condensed variable fonts.
 * @deps next/font/google, @fontsource-variable/noto-sans-arabic/wdth.css
 * @invariants Never apply letter-spacing to Arabic fonts; keep CSS variable names synced with globals.css.
 */
import "@fontsource-variable/noto-sans-arabic/wdth.css";
import { Aref_Ruqaa, IBM_Plex_Sans_Arabic } from "next/font/google";

export const arefRuqaa = Aref_Ruqaa({
  weight: ["400", "700"],
  subsets: ["arabic"],
  variable: "--font-wordmark",
  display: "swap",
});

export const ibmPlexSansArabic = IBM_Plex_Sans_Arabic({
  weight: ["400", "500", "600"],
  subsets: ["arabic"],
  variable: "--font-sans",
  display: "swap",
});

export const fontVariables = `${arefRuqaa.variable} ${ibmPlexSansArabic.variable}`;
