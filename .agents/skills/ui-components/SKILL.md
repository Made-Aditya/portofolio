---
name: ui-components
description: >-
  Build accessible, responsive, glassmorphic, mode-morphing UI components,
  EditableText/EditableImage primitives, and Creative/IT project showcases.
  Use when creating or modifying components in src/components/.
---

# UI Components, Glassmorphism & Editable Showcases

Components sit over the live 3D pixel desk diorama, use refined glassmorphic surfaces tuned for both modes, and render 100% of their text, images, and project cards from the live-editable `PortfolioDocument` store.

## 1. Layout Stability & Hero Framing
- **Frame the 3D Diorama:** Design the hero layout (e.g., asymmetric glass HUD panel on one side + floating mode toggle) so the visitor gets a clear, unobstructed view of the 3D pixel character sitting at his chair facing his monitor and laptop.
- Keep structural landmarks (top bar, mode switcher, section grid, card aspect ratios) stable across `creative` and `it` modes to avoid Cumulative Layout Shift (CLS) during morphs.

## 2. Token-Driven Styling & Glass Surfaces
- Never hardcode hex/rgb colors in JSX; consume semantic CSS variables from `src/styles/tokens.css` (`--bg-canvas`, `--glass-bg`, `--glass-border`, `--glass-shadow`, `--ink-primary`, `--ink-muted`, `--accent-primary`, `--accent-secondary`).
- Pair `backdrop-filter: blur(...)` glass surfaces with sufficient surface tint opacity and crisp hairline borders so foreground copy stays effortlessly readable (`≥ 4.5:1` contrast) even over bright or animated 3D pixels.

## 3. CMS-Ready Primitives (Every Word & Image Editable)
- Render **all** copy through `<EditableText>` so bold, italic, underline, and curated font overrides configured in the Admin Studio automatically take effect everywhere without touching component code.
- Render **all** replaceable imagery through `<EditableImage>` with explicit aspect-ratio containers and `object-cover` framing so Admin-uploaded images never break card layouts.

## 4. Unified Project Showcases (Creative ↔ IT)
Support dynamic project lists (`0` to `N` items—gracefully handling empty states, newly added items, and deleted items from Admin):
- **Creative Design cards:** Showcase artwork/pen-brush visuals/renders prominently with clean gallery/lightbox inspection and creative discipline tags.
- **IT cards:** Highlight coding/system architecture clarity, stack badges, problem-solution impact, and live demo / repo CTA buttons.
- Ensure keyboard accessibility (`:focus-visible` rings in both palettes, `Escape` and focus-trapping on modals/drawers) and responsive polish across `375px`, `768px`, and `1440px`.
