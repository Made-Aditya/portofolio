---
name: dual-mode-morph
description: >-
  Implement the seamless Creative Design <-> IT mode morph system: unified state,
  interpolated theme tokens (#F5E6CB vibrant studio <-> blue-black coding),
  synchronized glass/typography shifts, CMS-backed content cross-morphing, and
  the mode switcher control. Use when editing mode state, src/styles/tokens.css,
  src/data/defaultPortfolio.ts, or mode-aware UI.
---

# Dual-Mode Morph System

Switching between **Creative Design** (`creative`) and **IT** (`it`) is the signature interaction of this portfolio. On the public portfolio (`/`), it must feel like one living room and interface physically metamorphosing—never navigating to another page or mutating the URL.

## 1. Mode State Contract
- Valid modes: `'creative' | 'it'`. Default to `'creative'` on first visit.
- Keep mode state in a lightweight Zustand store (`src/store/useModeStore.ts`):
  - `mode: 'creative' | 'it'`
  - `targetMorph: 0 | 1` (`0` = creative, `1` = it)
  - `toggleMode()` and `setMode(mode)`
- **Clean Public URL:** Switching modes on `/` must **never** mutate `window.location`, push routes, or append `?mode=` query parameters. (Only the isolated secret Admin Studio uses its own protected route.)
- **Silent Preference Persistence:** Persist the visitor's last chosen mode in `localStorage` (`portfolio-mode`) inside `try/catch`, setting `<html data-mode="creative|it">` early to prevent theme flash.

## 2. Synchronized 4-Layer Morph
When the user clicks the mode switcher, orchestrate one cohesive transition (~650–900ms, expressive ease-out curve) across four layers simultaneously:

1. **Color, Glass & Surface Atmosphere (`src/styles/tokens.css`)**
   - `creative`: Bright gallery white `#FAFBF7` base, vibrant studio green + electric blue/pink/amber zine accents, eclectic multi-font headlines, airy frosted white glassmorphism.
   - `it`: Deep blue-black nocturnal base (`#070C18`–`#0D162B`), electric cyan/indigo coding accents, sleek dark smoked glassmorphism.
   - Register key color/alpha variables with CSS `@property` (or smooth CSS transitions) so glass cards, borders, glows, and backgrounds *morph* fluidly rather than snapping.
2. **Typography & Mood Feel**
   - Shift default theme font variables (`--font-display`, `--font-accent`) between expressive Creative warmth and crisp IT technical precision—while respecting any per-text explicit font override set by the Admin in `PortfolioDocument`.
3. **Surrounding 3D Pixel Desk World (`src/scene/`)**
   - The R3F 3D pixel diorama reads `targetMorph` inside `useFrame` and smoothly morphs room lighting, desk props, and what the character is actively working on across his desktop monitor and laptop screen.
4. **CMS-Backed Content Cross-Morph**
   - Read active mode content from `useContentStore` (`doc.modes[mode]`) so hero copy, rich-text formatting, featured projects, and skill badges cross-morph smoothly in place—reflecting any live edits saved in the Admin Studio.

## 3. Single-Source CMS-Ready Content
- Seed initial content in `src/data/defaultPortfolio.ts` conforming to `PortfolioDocument` (`shared` + `modes.creative` + `modes.it`).
- Never scatter inline `mode === 'it' ? 'Hardcoded A' : 'Hardcoded B'` copy in JSX; bind every visible text and image slot through `useContentStore` and `<EditableText>` / `<EditableImage>`.

## 4. Mode Switcher & Accessibility
- Keep the mode switcher unmistakable and reachable on desktop and mobile, clearly labeling both modes (using editable labels from `doc.shared`) and announcing switches via `aria-live="polite"`.
- Maintain WCAG AA contrast (≥ 4.5:1 body text) in both `#F5E6CB` Creative and Blue-Black IT palettes, and reduce morph motion to a fast gentle crossfade (≤ 150ms) under `prefers-reduced-motion: reduce`.
