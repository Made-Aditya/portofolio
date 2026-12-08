---
name: qa-and-deploy
description: >-
  Verify visual quality, dual-mode 3D pixel morph smoothness, CMS editability,
  accessibility, and free deployment on Cloudflare Pages (including Pages
  Functions, KV, and R2 bindings). Use before completing features or deploying.
---

# QA, Performance & Cloudflare Pages Deployment

## 1. Automated Verification Gate
Before considering any code task complete, run:
```powershell
pnpm verify
```
`pnpm verify` must execute TypeScript checking (`tsc --noEmit`), linting (`eslint`), and production bundling (`vite build`) cleanly with zero errors.

## 2. Visual, Morph & Admin CMS QA Checklist
1. **3D Pixel Diorama & Dual-Mode Morph:**
   - Verify the character-at-desk (monitor + laptop) scene renders crisply with pixel-art filtering and unobstructed hero framing.
   - Toggle `Creative (#F5E6CB vibrant) ↔ IT (blue-black dark)` repeatedly: confirm zero URL mutation on `/`, zero `<Canvas>` remounts, smooth glass/color transitions, and live monitor/laptop screen switching.
2. **100% Editable Content Check:**
   - Verify no public text or project card is hardcoded outside `PortfolioDocument`.
   - Test Admin Studio edits: bold, italic, underline, normal text, font switching, image upload/replacement, adding a project, and removing a project—confirm changes reflect accurately in both modes and survive page reload.
3. **Accessibility & Resilience:**
   - Confirm WCAG AA contrast (≥ 4.5:1) over glass surfaces in both palettes.
   - Verify `prefers-reduced-motion: reduce` and the non-WebGL fallback view.
   - Check responsive layouts at `375px`, `768px`, and `1440px`.

## 3. Free Hosting Architecture on Cloudflare Pages
Everything runs on **Cloudflare's $0 Free Tier**:
- **Static Frontend (`dist/`):** Built by Vite (`pnpm build`) and served globally by Cloudflare Pages with unlimited static bandwidth.
- **Serverless Admin API (`functions/api/*`):** Cloudflare Pages Functions colocated in the repo's `functions/` folder (100,000 free requests/day).
- **Content Storage (`PORTFOLIO_KV`):** Cloudflare Workers KV namespace storing the published `PortfolioDocument` JSON.
- **Image Storage (`PORTFOLIO_MEDIA`):** Cloudflare R2 bucket (10 GB free storage, zero egress fees) storing compressed `.webp` uploads.
- **Environment Secrets:** `ADMIN_SECRET` configured as an encrypted secret in Cloudflare Pages Settings (never committed to Git).
