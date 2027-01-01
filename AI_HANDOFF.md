# AI Coding Agent Handoff — Taaza Samachar (`ताज़ा समाचार`)

> **Update Notice (2027-01-01):** Some sections below reflect an earlier migration snapshot (`aaj-ki-khabar`, `seed.ts`, `Tiro Devanagari Hindi`, `TopUtilityBar`, `epaper`, `revalidate = 60`). The live repository now uses Cloudflare Worker `tazakhabar` ([wrangler.jsonc](file:///e:/Personal/Projects/News%20website/wrangler.jsonc)) plus Vercel `bom1` ([vercel.json](file:///e:/Personal/Projects/News%20website/vercel.json)), `src/data/defaults.ts`, Google Fonts (`Noto Serif Devanagari` + `Mukta` + `Archivo` + `Instrument Serif`), and `revalidate = 300`.

> **Purpose of this document:** Complete technical context, design system, deployment architecture, live CMS diagnostic results, required skills, and an actionable checklist for the next AI coding agent taking over this repository.

---

## 1. Immediate Priority Tasks for the Next AI Agent

### Task A — Rebrand Website from **आज की खबर (Aaj Ki Khabar)** to **ताज़ा समाचार (Taaza Samachar)**
Update all user-facing brand names, metadata, structured data, masthead/logo, SVG placeholders, compliance pages, and seed copy from:
- `आज की खबर` → `ताज़ा समाचार`
- `Aaj Ki Khabar` / `AAJ KI KHABAR` → `Taaza Samachar` / `TAAZA SAMACHAR`
- `aajkikhabar.in` / `https://www.aajkikhabar.in` → `tazasamacharlive.com` / `https://tazasamacharlive.com` (or `https://www.tazasamacharlive.com` — pick one canonical host and redirect the other consistently)
- Masthead monogram in `src/components/layout/MastheadLogo.tsx`: currently `आ` → update to `ता` (or `त`).

**Exact files containing old brand strings (`आज की खबर`, `Aaj Ki Khabar`, `aajkikhabar`, `aaj-ki-khabar`, `akk-`):**
- **App Metadata, JSON-LD & Sitemap:**
  - `src/app/layout.tsx` (site title, template, description, `openGraph.siteName`, inline theme script `akk-theme` — if renaming `akk-theme`, keep backward compatibility or migrate cleanly in `ThemeToggle.tsx` + `layout.tsx`)
  - `src/app/(site)/page.tsx` (`Organization` + `WebSite` JSON-LD `name`, `alternateName`, `sameAs`, `h1`)
  - `src/app/(site)/[category]/[slug]/page.tsx` (`openGraph.siteName`, `NewsArticle.publisher.name`)
  - `src/app/news-sitemap.xml/route.ts` (`<news:name>आज की खबर</news:name>`)
  - `src/app/studio/layout.tsx` & `src/app/studio/[[...tool]]/page.tsx` (Studio page title)
  - `src/app/(site)/search/page.tsx`
- **Compliance & Static Pages:**
  - `src/app/(site)/about/page.tsx`
  - `src/app/(site)/contact/page.tsx`
  - `src/app/(site)/corrections-policy/page.tsx`
  - `src/app/(site)/editorial-policy/page.tsx`
  - `src/app/(site)/epaper/page.tsx`
  - `src/app/(site)/grievance-officer/page.tsx`
  - `src/app/(site)/privacy-policy/page.tsx`
  - `src/app/(site)/terms/page.tsx`
- **Layout Components & Assets:**
  - `src/components/layout/MastheadLogo.tsx` (monogram `आ`, Hindi `आज की खबर`, English `AAJ KI KHABAR`, `aria-label`)
  - `src/components/layout/TopUtilityBar.tsx`
  - `src/components/layout/Footer.tsx`
  - `src/components/layout/ThemeToggle.tsx` (`akk-theme` key)
  - `public/assets/logo-512x512.svg` (`aria-label` and SVG artwork if desired)
  - `public/images/news-placeholder.svg`
  - `public/images/story-placeholder.svg`
- **CMS, Data, Env & Config:**
  - `sanity.config.ts` (`title: "आज की खबर — संपादकीय CMS"`, `name`)
  - `src/lib/sanity/env.ts` (fallback `siteBaseUrl` currently `"https://www.aajkikhabar.in"`)
  - `next.config.ts` (`images.remotePatterns` includes `cdn.aajkikhabar.in` — keep or add new CDN host if needed)
  - `src/data/seed.ts` (49 matches across author emails/bios, sample headlines, tags, and copy)
  - `.env.example` and `README.md`
- **Do NOT blindly rename without coordinating Cloudflare:**
  - `wrangler.jsonc` (`"name": "aaj-ki-khabar"`, `"service": "aaj-ki-khabar"`) and `package.json` (`"name": "aaj-ki-khabar"`) match the deployed Cloudflare Worker service (`aaj-ki-khabar`). Changing `wrangler.jsonc`'s `name` will deploy a brand-new Worker instead of updating the existing one attached to `tazasamacharlive.com`. Leave Worker service name as `aaj-ki-khabar` unless intentionally migrating domains/bindings.

---

### Task B — Fix & Verify Live CMS (Sanity) Integration
**Live verification performed on 2026-12-04 against `https://www.tazasamacharlive.com` found the following exact status:**

1. **`/studio` is blocked by Sanity CORS (`PreflightMissingAllowOriginHeader`):**
   - `https://www.tazasamacharlive.com/studio` returns HTTP `200` and loads the Sanity Studio shell for Sanity Project ID **`4akhzn0c`**, but gets stuck on `Loading` because requests to `https://4akhzn0c.api.sanity.io/v2026-11-24/users/me` and `/auth/providers` fail CORS preflight (`No 'Access-Control-Allow-Origin' header`).
   - **Fix required:** In Sanity Manage (`https://www.sanity.io/manage`) for project `4akhzn0c` → **API → CORS origins**, add **both** origins with **Allow credentials** enabled:
     - `https://tazasamacharlive.com`
     - `https://www.tazasamacharlive.com`
     - (And `http://localhost:3000` for local dev if not already present.)

2. **Cloudflare Worker Environment Variables are incomplete:**
   - **Cloudflare Builds → Variables and secrets (`main`):** `NEXT_PUBLIC_SANITY_PROJECT_ID=4akhzn0c`, `NEXT_PUBLIC_SANITY_DATASET=production`, `NEXT_PUBLIC_SANITY_API_VERSION=2026-02-01` are set at build time.
   - **Cloudflare Runtime variables and secrets (Production):** Currently **empty**.
   - **Missing in both Build & Runtime:**
     - `NEXT_PUBLIC_SITE_URL` (missing — causes `/news-sitemap.xml`, `sitemap.xml`, `robots.txt`, canonical links, and JSON-LD to emit `https://www.aajkikhabar.in/...`). Set this to `https://www.tazasamacharlive.com` (or `https://tazasamacharlive.com`).
     - `SANITY_API_READ_TOKEN` (needed if dataset is private or for preview/drafts).
     - `REVALIDATE_SECRET` (required by `POST /api/revalidate` for Sanity publish webhooks).
     - Optional: `CLOUDFLARE_ZONE_ID` and `CLOUDFLARE_API_TOKEN` (for edge cache purge in `/api/revalidate`).

3. **Content source currently serving Seed Fallback:**
   - `https://www.tazasamacharlive.com/news-sitemap.xml` returns HTTP `200` valid Google News XML, but currently serves the built-in fallback articles from `src/data/seed.ts` (and uses `https://www.aajkikhabar.in/...` URLs).
   - Once CORS is added on Sanity `4akhzn0c`, verify login at `/studio`, publish real articles in Sanity (or verify dataset visibility), configure the Sanity webhook to `POST /api/revalidate` with HMAC-SHA256 `X-Webhook-Signature`, and confirm live Sanity articles replace `seed.ts` on `/` and `/news-sitemap.xml`.

4. **Minor CSP Console Error Observed Live:**
   - `https://static.cloudflareinsights.com/beacon.min.js` is blocked by `Content-Security-Policy` `script-src` in `next.config.ts`. Add `https://static.cloudflareinsights.com` to `script-src` (and `connect-src` `https://cloudflareinsights.com` if needed) if Cloudflare Web Analytics is enabled.

---

## 2. Full Website Context & Architecture

- **Brand & Locale:** Hindi news publication (`lang="hi"`, `locale: "hi_IN"`, timezone locked to `Asia/Kolkata` / IST `+05:30`).
- **GitHub Repo:** `https://github.com/amandeavor/aaj-ki-khabar.git` (`main` branch).
- **Framework & Libraries (`package.json`):**
  - `next`: `^16.4.6` (App Router, Turbopack dev) — *Always check `node_modules/next/dist/docs/` before writing Next.js code (`AGENTS.md`).*
  - `react` / `react-dom`: `^19.2.4`
  - `typescript`: `^5.9.3`
  - `tailwindcss`: `^4.1.18` (`@tailwindcss/postcss`)
  - `sanity`: `^6.26.0`, `next-sanity`: `^13.5.1`, `@portabletext/react`: `^8.0.2`, `@sanity/client`: `^8.11.0`, `@sanity/image-url`: `^2.0.2`
  - `lucide-react`: `^1.0.1`
  - `@opennextjs/cloudflare`: `1.20.19`, `wrangler`: `4.170.0`

### Directory & Module Map
- `src/app/(site)/` — Public site wrapped in `SiteChrome.tsx` (`TopUtilityBar`, `HeaderAndNav`, `BreakingTicker`, `Footer`, `MobileBottomNav`):
  - `page.tsx` — Homepage (`HeroCluster`, `LatestNewsPanel`, `RegionalSwitcher`, `TrendingStrip`, `CategoryModule`, `VisualAndVideoStrip`, opinion/explainers, `AdSlotContainer`, `Organization` + `WebSite` JSON-LD).
  - `[category]/[slug]/page.tsx` — Article detail (`ReadingProgressBar`, `ArticleBody`, `LiveBlogTimeline`, `ArticleShareBar`, `PostArticleFooter`, WhatsApp `1200x630` OG image URL helper, `NewsArticle` + `BreadcrumbList` JSON-LD).
  - `category/[slug]/`, `state/[slug]/`, `author/[slug]/`, `search/`, `epaper/`, and editorial trust pages (`about`, `contact`, `editorial-policy`, `corrections-policy`, `grievance-officer`, `privacy-policy`, `terms`).
- `src/app/studio/[[...tool]]/` — Embedded Sanity Studio v6 (`StudioLoader.tsx` → `StudioClient.tsx`, client-only dynamic import `ssr: false`), isolated from site chrome and dark mode via `src/app/studio/layout.tsx` and `#studio-shell`.
- `src/app/api/revalidate/route.ts` — On-demand ISR + optional Cloudflare Zone cache purge webhook (`POST`, HMAC-SHA256 `X-Webhook-Signature` verified via `crypto.timingSafeEqual`, in-memory IP rate limit 30 req/60s, calls `revalidateTag(..., "max")` and `revalidatePath(...)`).
- `src/app/news-sitemap.xml/route.ts`, `src/app/sitemap.ts`, `src/app/robots.ts` — Google News 48h sitemap (`xmlns:news`, `language: hi`, `+05:30`), full sitemap, and `robots.txt` blocking `/studio` and `/api/`.
- `src/lib/cms/repository.ts` — Unified data repository with React `cache()`, Sanity GROQ fetching (`src/lib/sanity/queries.ts`), and automatic fallback to `src/data/seed.ts`.
- `src/lib/hindi.ts` — NFC normalization (`normalizeHindiText`), Kruti Dev/Chanakya detection (`detectLegacyHindiFont`), Devanagari→Hinglish ASCII slugifier (`generateHinglishSlug`), IST formatters (`formatExactIST`, `formatISTDateOnly`, `formatRelativeHindi`, `toISTIsoString`), Hindi reading time (`estimateReadingTimeHi`).
- `src/sanity/schemaTypes/` — `article`, `liveUpdate`, `breakingTicker`, `categoryOrRegion`, `author`, `adSlot`, `tag`, plus `validation.ts` (`validateHindiUnicode`, `validateAsciiSlug`).
- `src/components/article/ArticleBody.tsx` — Portable Text renderer supporting `readAlso`, `factCheck`, `socialEmbed` (YouTube/X/Instagram facade), `inlineAd`, and `image` blocks.

---

## 3. Design Principles

1. **Warm Editorial Paper Tokens (`src/app/globals.css`):**
   - **Light theme:** `--color-canvas: #FAF7F3`, `--color-surface: #FFFDF9`, `--color-panel: #F1EDE6`, `--color-rule: #DED8D0`, `--color-rule-strong: #C9BDB0`, `--color-ink: #121212`, `--color-charcoal: #27251F`, `--color-muted: #625A51`, `--color-accent: #A3452E` (terracotta/vermilion), `--color-accent-dark: #853520`, `--color-accent-wash: #F5EBE5`.
   - **Dark theme (`.dark`):** `#121110` canvas, `#1B1917` surface, `#25221F` panel, `#F5F0E8` text, `#E87358` coral-terracotta accent. Persisted via `localStorage` (`akk-theme`) and applied pre-paint in `src/app/layout.tsx` (disabled on `/studio`).
   - Always use semantic theme tokens (`bg-canvas`, `bg-surface`, `text-ink`, `text-muted`, `text-accent`, `border-rule`) — never hardcode light/dark hex values in components.
2. **Devanagari-First Typography:**
   - Self-hosted `.woff2` fonts in `src/app/fonts/`:
     - `Tiro Devanagari Hindi` (`--font-display-hi`, `.font-editorial`, `.section-title`) for editorial display headlines.
     - `Noto Sans Devanagari` (`--font-devanagari`) for body text and UI.
     - `Inter` (`--font-inter`, `.font-brand`) for English labels and numeric figures (`tabular-nums`).
   - Body `line-height: 1.85`; headings `line-height: 1.35` with `padding-top/bottom: 2px` (`.hindi-matra-safe` `4px`) to prevent Devanagari upper/lower *matra* clipping.
3. **Layout, Accessibility & Security:**
   - Max container width `1328px` (`.site-shell`), article column `max-w-[1080px]`.
   - Skip link (`मुख्य सामग्री पर जाएं`), `scroll-margin-top` for sticky header anchors, `:focus-visible` accent outlines, `prefers-reduced-motion` support, `touch-action: manipulation`.
   - Strict security headers + CSP in `next.config.ts` (HSTS, `SAMEORIGIN`, `nosniff`, `strict-origin-when-cross-origin`).

---

## 4. Deployment & Caching Architecture

- **Hosting:** Cloudflare Workers via `@opennextjs/cloudflare` (`1.20.19`) and `wrangler` (`4.170.0`) on Node.js 24 (`.node-version`).
- **Cloudflare Bindings (`wrangler.jsonc` & `open-next.config.ts`):**
  - `compatibility_flags`: `["nodejs_compat", "global_fetch_strictly_public"]`
  - `ASSETS` (`.open-next/assets`), `IMAGES` (Cloudflare Images), `WORKER_SELF_REFERENCE` (`aaj-ki-khabar`)
  - `NEXT_INC_CACHE_KV` (Workers KV incremental cache, `kv-on-demand`)
  - `NEXT_CACHE_DO_QUEUE` (`DOQueueHandler` SQLite Durable Object)
  - `NEXT_TAG_CACHE_DO_SHARDED` (`DOShardedTagCache` SQLite Durable Object, `baseShardSize: 4`)
- **DNS & Domains:**
  - GoDaddy nameservers → `dana.ns.cloudflare.com`, `duke.ns.cloudflare.com`.
  - Worker custom domains (`Production`): `tazasamacharlive.com` & `www.tazasamacharlive.com`.
- **Commands (`package.json`):**
  - `npm run dev` — `next dev --turbopack` (`http://localhost:3000`)
  - `npm run build` — `opennextjs-cloudflare build` (runs `npm run build:next` + packages `.open-next/worker.js`)
  - `npm run preview` — `npm run build && opennextjs-cloudflare preview` (`http://localhost:8787`)
  - `npm run deploy` — `npm run build && opennextjs-cloudflare deploy` (or auto-deploy via Cloudflare Workers Builds on `main`: build `npm run build`, deploy `npx wrangler deploy`)
  - `npm run typecheck` (`tsc --noEmit`) & `npm run lint` (`eslint .`)
- **Caching Rules:**
  - ISR: `revalidate = 60` on `/` and `/news-sitemap.xml`; `300` on `/sitemap.xml`; `3600` on `/[category]/[slug]`.
  - CDN `Cache-Control` in `next.config.ts`: `s-maxage=60, stale-while-revalidate=300` (home, category, state), `s-maxage=3600, stale-while-revalidate=86400` (articles), `s-maxage=60, stale-while-revalidate=120` (`/news-sitemap.xml`).

---

## 5. Essential Skills for the AI Coding Agent

Most of these skills are already installed in `.agents/skills/` (tracked in `skills-lock.json`).

### Must-Have Skills (Core Reliability)
1. **`next-dev-loop` + `node_modules/next/dist/docs/`** — Next.js 16 App Router patterns, Server/Client boundaries, React 19 compatibility, and runtime verification against `next dev`.
2. **`workers-best-practices`, `workers-development`, `frameworks-on-cloudflare`, `wrangler`, `durable-objects`** — Crucial so code stays compatible with OpenNext + Cloudflare Workers (`nodejs_compat`, KV/DO caching, no unsupported Node-only filesystem assumptions at runtime).
3. **`sanity-best-practices`, `content-modeling-best-practices`, `portable-text-serialization`** — Managing Sanity v6 schemas, GROQ queries, `seed.ts` fallback parity, custom Portable Text blocks, Kruti Dev validation, and `/api/revalidate` webhooks.
4. **`tailwind-4-docs`, `tailwind-design-system`, `frontend-design`** — Maintaining `@theme` design tokens, dark/light mode consistency, and Devanagari typography.
5. **`seo-aeo-best-practices`, `seo-audit`** — Preserving Google News sitemap (`/news-sitemap.xml`), `NewsArticle` / `BreadcrumbList` JSON-LD, canonical URLs, and IST timestamps.

### Should-Have Skills (Making the Site Top-Tier & Scaling)
1. **`web-perf`, `next-bundle-optimizer`, `vercel-react-best-practices`, `vercel-composition-patterns`** — Optimizing LCP/INP on mobile 4G networks, image sizing, and keeping client JS bundles minimal.
2. **`impeccable`, `ui-ux-pro-max`, `web-design-guidelines`, `article-magazine`** — Refining editorial reading hierarchy, Hindi accessibility, dark mode contrast, and mobile ergonomics.
3. **`sanity-studio-listeners`, `sanity-form-component-suspense`, `content-experimentation-best-practices`, `portable-text-conversion`** — Scaling Sanity Studio for active newsrooms, preventing listener exhaustion, content imports, and headline/layout experimentation.

---

## 6. Verification Checklist Before Finishing Any Change
1. `npm run typecheck` passes with zero errors.
2. `npm run lint` passes with zero errors.
3. `npm run build` (`opennextjs-cloudflare build`) completes with `OpenNext build complete.`.
4. Verify in browser (`npm run preview` or live domain):
   - Homepage (`/`) in light & dark mode, desktop & mobile
   - Article page (`/[category]/[slug]`), JSON-LD, and OG tags
   - Search (`/search?q=...`), category (`/category/...`), and state (`/state/...`) pages
   - `/news-sitemap.xml` and `/sitemap.xml` show the right canonical domain and live articles
   - `/studio` loads Sanity Studio login/workspace without CORS or console errors
