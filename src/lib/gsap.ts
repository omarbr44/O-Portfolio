/**
 * @module src/lib/gsap
 * @purpose Configures and exports GSAP with ScrollTrigger and SplitText registered once.
 * @deps gsap, gsap/ScrollTrigger, gsap/SplitText
 * @invariants Never call SplitText with type "chars" on Arabic text; only "lines" or "words".
 */
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText);
  // Prevent mobile address-bar show/hide from recalculating scroll triggers mid-gesture.
  ScrollTrigger.config({ ignoreMobileResize: true });
}

export { gsap, ScrollTrigger, SplitText };
