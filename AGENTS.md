# Portfolio Project — Agent Guardrails & Invariants

This repository is an **agent-built dual-mode interactive portfolio** showcasing two career tracks—**Creative Design** and **IT**—inside a single, seamless, continuously morphing web experience, backed by a **live-editable Admin Studio** hosted free on **Cloudflare Pages**.

## 1. Core Experience Contract
- **One Public App, One Clean URL, One Living Canvas:** On the public portfolio (`/`), switching between `creative` and `it` mode is an in-place **morph** (palette, glass surfaces, typography feel, 3D pixel desk scene, and showcased content).
- **Never** split Creative Design and IT into separate public pages, routes, or URL query parameters (`?mode=`).
- **Never** unmount or recreate the Three.js `<Canvas>` on mode switch.
- **Zero-Code Live Editing (Admin Studio):** Every visible word (including bold/italic/underline & font choice), image, and project list on the public page must be driven by a serializable `PortfolioDocument` data layer editable from a protected, lazy-loaded Admin route without modifying source code.

## 2. Locked Tech Stack
- **Framework:** Vite + React 19 + TypeScript (`strict: true`)
- **Styling:** Tailwind CSS + semantic CSS custom properties (`src/styles/tokens.css`) + glassmorphism utilities
- **3D / Interactive:** `three`, `@react-three/fiber@^9` (WebGL only — do NOT install v10/WebGPU), `@react-three/drei` (stylized **3D pixel / voxel diorama** aesthetic)
- **State:** `zustand` (shared lightweight stores for mode/morph state and live-editable portfolio content)
- **Package Manager:** `pnpm` only (never run `npm` or `yarn`)
- **Hosting & Free Persistence Target:** **Cloudflare Pages** (free static CDN + **Pages Functions** for `/api/*` + free **Cloudflare KV** for JSON content + free **Cloudflare R2** for uploaded images, with automatic `localStorage` fallback during local dev). Do not introduce paid services or persistent Node servers.

## 3. Standard Commands
When `package.json` is initialized, define and use these scripts:
- Dev server: `pnpm dev`
- Typecheck: `pnpm typecheck`
- Lint: `pnpm lint`
- Production build: `pnpm build`
- Full verification gate: `pnpm verify` (runs `typecheck`, `lint`, and `build` in sequence)

> **Windows / PowerShell note:** Prefer running `pnpm verify` rather than chaining commands with `&&` in PowerShell 5.1.

## 4. Hard Invariants (Non-Negotiable)
1. **Persistent 3D Root:** Mount a single `<Canvas>` for the public experience; morph its voxel/pixel scene, live monitor/laptop screen textures, lighting, and atmosphere continuously via damped interpolation.
2. **Semantic Tokens Only:** Never hardcode hex/rgb/hsl color literals inside React JSX; read all theme colors, glass tokens, radii, and motion variables from `src/styles/tokens.css`.
3. **100% Editable Content (No Hardcoded Copy):** Never hardcode static strings, headings, button labels, or project arrays directly in public JSX. All text, inline rich styles (bold/italic/underline + font selection), images, and projects must read from `PortfolioDocument` (`src/data/defaultPortfolio.ts` hydrated by CMS storage).
4. **Server-Verified Admin Security:** Never rely solely on client-side JS obscurity for Admin Studio access; protect all write/upload endpoints server-side via Cloudflare Pages Functions secrets/tokens and sanitize all rich text against XSS.
5. **Zero-Allocation 3D Loop:** Never instantiate Three.js objects (`Vector3`, `Color`, `Euler`, geometries, materials) or trigger React state updates inside `useFrame`.
6. **Accessibility & Fallbacks:** Maintain WCAG AA contrast (≥ 4.5:1 body text) in both modes, provide a styled non-WebGL fallback if WebGL fails, and honor `prefers-reduced-motion: reduce`.
7. **Definition of Done:** Every code change must pass `pnpm verify` cleanly before reporting completion.

## 5. Workspace Skills Index
Activate the matching skill before working in its domain:
- **Dual-Mode Morph & Content:** `.agents/skills/dual-mode-morph/SKILL.md`
- **Three.js 3D Pixel Desk Scene:** `.agents/skills/threejs-scene/SKILL.md`
- **Visual Direction, Palettes & Fonts:** `.agents/skills/frontend-design/SKILL.md`
- **UI Components, Glassmorphism & Showcases:** `.agents/skills/ui-components/SKILL.md`
- **Live-Editable Admin Studio & Auth:** `.agents/skills/admin-cms/SKILL.md`
- **QA, Performance & Cloudflare Deployment:** `.agents/skills/qa-and-deploy/SKILL.md`
