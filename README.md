# Dual-Mode 3D Pixel Portfolio (`Creative Design` ↔ `IT`)

An interactive single-page portfolio built with **Vite + React 19 + TypeScript + Tailwind CSS + Three.js (React Three Fiber v9) + Zustand**, designed to deploy for **\$0/month on Cloudflare Pages** with a live-editable **Admin Studio (`/desk-control`)**.

## Highlights
- **Seamless Dual-Mode Morph:** Switch between **Creative Design** (`#F5E6CB` warm sunlit studio, pen/brush craft, frosted ivory glass) and **IT** (nocturnal blue-black, coding architecture, dark smoked glass) on a single clean URL without unmounting the 3D canvas.
- **3D Pixel / Voxel Desk Diorama:** Over-the-shoulder 3/4 back-side view of a character seated at his desk facing a live pixel-art **desktop monitor** and **open laptop** whose active work, lighting, and desk props morph dynamically with the selected mode.
- **100% Live-Editable Without Code Changes (`/desk-control`):**
  - Edit **every word** on the site with **Bold**, *Italic*, <u>Underline</u>, Normal, and a **7-font picker**.
  - Upload or replace images (auto-compressed in-browser to `.webp`).
  - Add, remove, and reorder projects independently in Creative Design and IT modes.
  - Protected by **Option A** server-verified `ADMIN_SECRET` passphrase (+ optional 6-digit `ADMIN_TOTP_SECRET` authenticator code) via Cloudflare Pages Functions (`functions/api/*`) + free **Cloudflare KV**.

## Development Commands

```powershell
pnpm dev        # Start local dev server
pnpm typecheck  # Type-check frontend + Cloudflare Pages Functions
pnpm lint       # Run ESLint
pnpm build      # Build production static bundle to dist/
pnpm verify     # Full verification gate (typecheck + lint + build)
```

## Deploying Free on Cloudflare (`portofolio-for-fun`)

1. Push this repository to **GitHub** (`Made-Aditya/portofolio_for_fun`).
2. In [Cloudflare Dashboard](https://dash.cloudflare.com/) → **Compute (Workers & Pages)** → your **`portofolio-for-fun`** project (**Workers Builds**):
   - **Build command:** `pnpm build`
   - **Deploy command:** `npx wrangler deploy`
   - Static SPA assets (`dist/`) and `/api/*` Admin Studio routes are configured automatically via `wrangler.jsonc` and `worker/index.ts`.
3. Under your Worker's **Settings → Variables and Secrets**, add a Secret:
   - `ADMIN_SECRET` = *(your secret passphrase for `/desk-control`)*
   - *(Optional)* `ADMIN_TOTP_SECRET` = *(Base32 TOTP secret if enabling 6-digit phone codes)*
4. To save `/desk-control` edits live for all visitors:
   - Create a free KV namespace in **Storage & Databases → KV** named `PORTFOLIO_KV`.
   - Copy its Namespace ID into the `kv_namespaces` block in `wrangler.jsonc` (or bind it under variable name `PORTFOLIO_KV`).
