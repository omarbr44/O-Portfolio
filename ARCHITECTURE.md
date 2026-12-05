# Architecture & Engineering Rules

Non-negotiable standards for this Arabic (`dir="rtl"`) Next.js App Router portfolio. Every future edit must adhere to these rules.

## 1. Commenting Standard
- Every file in `src/lib/` and `src/components/` MUST start with a concise JSDoc header containing:
  - `@module` — Module identifier / path
  - `@purpose` — Single-sentence summary of responsibility
  - `@deps` — Key external or internal dependencies
  - `@invariants` — Critical rules that must not be broken
- Inline comments explain *why* a non-obvious decision or constraint exists, never *what* obvious JSX or code is doing.

## 2. DRY & Data Separation
- Zero hardcoded UI copy in JSX.
- All Arabic text, labels, metadata, and navigation/action links live in `src/content/` with strict TypeScript types.

## 3. RTL & Arabic Typography Rules
- **Logical CSS utilities only:** Always use Tailwind logical utilities (`ps-`, `pe-`, `ms-`, `me-`, `start-`, `end-`, `text-start`, `border-s`). Never use physical `pl-`, `pr-`, `left-`, `right-` unless strictly required for centered overlays.
- **No letter-spacing on Arabic text:** NEVER apply `letter-spacing` (`tracking-*` other than `tracking-normal` / `0`) to Arabic text—it breaks cursive glyph connections.
- **No character-level text splitting:** NEVER use GSAP `SplitText` with `type: "chars"` on Arabic text (breaks cursive ligatures and contextual forms). Only split by `lines` or `words`.
- **Scoped typography exception:** Decorative Latin brush font `Mr_Dafoe` (`mrDafoe.className`) is strictly scoped to project signature stamps inside `#work` cutout bays; all Arabic copy, headings, navigation, and UI remain 100% `Readex Pro`.

## 4. Performance & Rendering Rules
- **Server Components by default:** Keep pages and layouts as React Server Components. Isolate `"use client"` strictly to small interactive leaf components.
- **Compositor-only animations:** Animate only compositor-safe properties (`transform`, `opacity`, `clip-path`). Avoid animating layout properties (`width`, `height`, `top`, `left`, `margin`, `padding`).
- **Motion LazyMotion:** Always use `m.*` from `motion/react` inside `<LazyMotion features={domAnimation} strict>`.
