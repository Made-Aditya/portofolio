---
name: admin-cms
description: >-
  Architect and implement the zero-code live-editable content system and secret
  Admin Studio: rich-text formatting (bold, italic, underline, normal + font
  picker), image replacement/uploads, project add/remove/reorder, Cloudflare KV/R2
  persistence, and secure rotating/authenticated admin access. Use whenever
  working on content schemas, Editable* components, src/admin/, or functions/api/.
---

# Live-Editable Content & Secret Admin Studio

Every word, rich-text emphasis, font choice, image, and project card on the portfolio must be **editable from the browser without modifying code or redeploying**, while keeping the public site fast, secure, and 100% free on Cloudflare Pages.

## 1. Unified Serializable Content Schema (`PortfolioDocument`)
Store the entire site's editable state in a single strongly-typed JSON document (`src/types/portfolio.ts`, seeded by `src/data/defaultPortfolio.ts` and managed in `src/store/useContentStore.ts`):

- **Zero Hardcoded Public Strings:** Every heading, badge, button label, nav link text, bio paragraph, contact label, footer note, and empty-state message must come from `PortfolioDocument`—never hardcoded inside JSX.
- **Structured Rich Text (`RichTextValue`):**
  - Every editable text slot supports inline **Normal**, **Bold**, **Italic**, **Underline**, and a **Font Family override** chosen from the curated font registry (`editorial`, `sans`, `mono`, `pixel`, `handwritten`, or `inherit` to follow active mode defaults).
  - Store rich text either as structured inline spans (`Array<{ text: string; bold?: boolean; italic?: boolean; underline?: boolean; font?: FontKey }>`) or strictly whitelisted sanitized HTML (`<b>`, `<i>`, `<u>`, `<span data-font="...">` only—strip all scripts, attributes, and arbitrary tags on both client and server to eliminate XSS).
- **Editable Media (`ImageAsset`):**
  - Every image slot stores `{ src: string; alt: string; focalPoint?: [number, number] }`.
  - Support both pasting external image URLs and uploading files directly from the Admin Studio (auto-compress/resize client-side via `<canvas>` to `.webp` ≤ 1600px before uploading so free storage lasts for thousands of images).
- **Dynamic Project Collections:**
  - Both `modes.creative.projects` and `modes.it.projects` support **Add**, **Edit**, **Reorder (up/down or drag)**, and **Delete**, including project title, rich description, cover/gallery images, tags, and external/demo links.

## 2. Reusable `<EditableText>` & `<EditableImage>` Primitives
- Build public components using lightweight `<EditableText path="..." />` and `<EditableImage path="..." />` wrappers.
- **Public Visitor Path:** Renders clean semantic HTML (`<h1>`, `<p>`, `<span>`, `<img>`) with zero editor bundle weight.
- **Admin Studio Path:** Lazy-load (`React.lazy`) the rich-text toolbar (Bold / Italic / Underline / Clear Formatting / Font Dropdown), inline/side-panel editor, image uploader, and project list manager only when the authenticated Admin Studio is active.

## 3. Free Persistence Architecture (Cloudflare Pages + Local Fallback)
Design a clean storage adapter (`src/services/contentStorage.ts`) that works seamlessly in both local dev and production:
1. **Production (Cloudflare Free Tier):**
   - `GET /api/portfolio` (Cloudflare Pages Function) reads the latest published `PortfolioDocument` JSON from **Cloudflare KV** (`PORTFOLIO_KV`), falling back to `defaultPortfolio` if empty.
   - `PUT /api/portfolio` validates admin auth + schema, then writes updated JSON to `PORTFOLIO_KV`.
   - `POST /api/upload` validates admin auth + MIME/size, then stores compressed `.webp` images in **Cloudflare R2** (`PORTFOLIO_MEDIA` bucket, 10 GB free) or KV for small assets, returning a clean `/api/media/<key>` URL.
2. **Local Dev / Unconfigured Fallback:**
   - Automatically persists drafts to `localStorage` (`portfolio-cms-draft`) and provides **Export JSON / Import JSON / Reset to Default** buttons so no edits are ever lost even offline.

## 4. Admin URL & Security Guardrails
- **Never rely on a hidden/random URL alone as authentication.** Client-side JavaScript bundles are public—any URL formula computed purely in browser JS can be reverse-engineered in DevTools.
- **Defense in Depth:**
  1. **Route Gate:** If using a dynamic hourly slug (e.g., `/gate-<token>` derived server-side via `HMAC-SHA256(ADMIN_SECRET, currentUtcHourBucket)` with ±1 hour grace window so `:00` clock rollovers don't break active sessions) or a fixed `/admin` route, verify access via `/api/admin/verify`.
  2. **Authenticated Session:** Require a strong **Admin Passphrase** (and/or 6-digit TOTP code) verified in Cloudflare Pages Functions (`env.ADMIN_SECRET`), issuing an `HttpOnly; Secure; SameSite=Strict` signed session token so active editing never drops when the hour changes.
  3. **Rate Limiting & No-Index:** Emit `X-Robots-Tag: noindex, nofollow` on admin routes and reject unauthenticated `PUT`/`POST`/`DELETE` calls with `401 Unauthorized`.
