---
name: frontend-design
description: >-
  Guidance for distinctive visual design across Creative Design (#F5E6CB warm
  vibrant studio + pen/brush craft) and IT (blue-black nocturnal coding + glass)
  modes, plus curated typography for the CMS. Use when defining palettes, glass
  surfaces, typography, layouts, or critiquing aesthetics.
---

# Frontend Design

Approach this as the design lead crafting a signature dual-identity portfolio where **3D pixel-game charm meets refined modern glassmorphism and editorial/technical craft**. Honor the client's visual brief faithfully while ensuring every detail feels cohesive, intentional, and non-templated.

## Locked Visual Direction (Client Brief)

### 1. Creative Design Mode (`creative`) — Bright Gallery White, Vibrant Green & Eclectic Multi-Font Zine
- **Base Atmosphere:** Crisp luminous gallery white (**`#FAFBF7`** with soft sage-mint depth **`#EEF5EA`**) and airy frosted white glass surfaces (`rgba(255, 255, 255, 0.80)`) so vibrant colors and bold typography leap off the page.
- **Vibrant Accents:** Electric studio green (**`#16C768`** button fills with deep `#062113` ink; `#0A7A44` WCAG AA text accent) paired with playful Behance-zine color pops in electric cobalt (`#2563EB`), hot pink (`#EC4899`), and sunny amber (`#F59E0B`), plus starburst/flower section markers and hairline editorial rules.
- **Eclectic Multi-Font Headlines:** Mix contrasting curated typefaces (`Archivo Black`, `Syne`, `Bricolage Grotesque`, italic `Instrument Serif`, `Pixelify Sans`, `Caveat`) across Creative headlines via sanitized `<span data-font="..." data-accent="...">` spans so every single word remains live-editable in Admin Studio.

### 2. IT Mode (`it`) — Deep Blue-Black Nocturnal Engineering
- **Base Atmosphere:** Deep midnight blue-black (**`#070B14`** to **`#0D1526`**) rather than flat neutral grey or pure `#000000`—evoking a calm late-night multi-monitor coding sanctuary illuminated by screen glow.
- **Coding Accents:** Crisp electric cyan-blue, indigo-violet, and slate-ice highlights with subtle syntax-inspired color tokens, precision hairline borders, and dark smoked-glass cards (`backdrop-filter: blur(...)` with luminous subtle top-edge highlights).
- **Avoid Clichés:** Skip generic Matrix acid-green rain; lean into refined IDE/system-architecture elegance that complements the 3D pixel coder scene.

### 3. Shared DNA & Glassmorphism Restraint
- Both modes represent **the same creator viewed in two element states**. Keep spatial grid, navigation anchor, and card proportions stable across modes so switching feels like time-of-day, tools, and atmosphere morphing around the desk.
- **Glass Effect Discipline:** Use translucent glass (`backdrop-filter`) for floating HUD bars, hero callouts, and showcase cards sitting over the 3D scene—always paired with a solid enough alpha fallback and crisp border contrast so text over the 3D canvas never blurs into illegibility.

## Curated Font System (Public Theme + Admin Font Picker)
Load a tight, purposeful palette of fonts (e.g., 5–6 curated families via Google Fonts / local font-face) exposed as CSS variables so both mode defaults AND per-element Admin Studio font overrides stay tasteful and fast:
1. **Expressive Editorial / Serif** (e.g., *Fraunces* or *Instrument Serif*) — warm Creative headlines.
2. **Clean Humanist / Geometric Sans** (e.g., *Plus Jakarta Sans* or *Space Grotesk*) — versatile UI & headings.
3. **Crisp Technical Mono** (e.g., *JetBrains Mono*) — IT mode accents, tags, & code-flavored titles.
4. **3D Pixel / Retro Display Accent** (e.g., *Silkscreen* or *Pixelify Sans*) — subtle nod to the 3D pixel diorama (used sparingly on badges/HUD, never for long body copy).
5. **Handcrafted / Brush Script Accent** (e.g., *Caveat* or *Kalam*) — optional playful Creative annotation font.

## Anti-Slop Principles
- **Let the Hero Scene Breathe:** On the opening viewport, frame the 3D pixel character at his monitor + laptop cleanly instead of burying the whole screen under giant opaque boxes. Place typography and the mode switcher so the eye naturally takes in both the headline and the live monitor screens.
- **Avoid AI Template Tells:** No fake `01 / 02 / 03` numbering on unsequenced cards, no `WORD — fragment` eyebrows above every heading, and no `→` appended mechanically to every button.
- **Purposeful Motion:** Choreography belongs to the Creative ↔ IT morph, subtle glass/card sheen, interactive 3D screen reactions, and smooth project inspection—not repetitive slide-up-on-scroll boilerplate on every paragraph.
