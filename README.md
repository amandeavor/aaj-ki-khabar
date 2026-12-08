# ताज़ा समाचार · Taaza Samachar

> **Proprietary Hindi Digital News Portal** — Built with Next.js App Router, Sanity CMS, Tailwind CSS, and Cloudflare Workers.
>
> Live Domain: **https://www.tazasamacharlive.com**

[![Next.js](https://img.shields.io/badge/Next.js-16.4.6-000000?style=flat-square&logo=next.js)](https://nextjs.org/)
[![Sanity](https://img.shields.io/badge/Sanity-v6.26.0-F03E2F?style=flat-square&logo=sanity)](https://www.sanity.io/)
[![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-OpenNext-F38020?style=flat-square&logo=cloudflare)](https://developers.cloudflare.com/workers/)
[![License](https://img.shields.io/badge/License-All%20Rights%20Reserved-red?style=flat-square)](./LICENSE)

---

## Overview

**Taaza Samachar (ताज़ा समाचार)** is a production Hindi digital news platform engineered for fast mobile reading, newsroom-friendly publishing, Google News & Discover readiness, and edge-cached delivery on Cloudflare Workers.

### Core Capabilities

- **Editorial CMS (`/studio`)**
  - Simplified single-page article editor (`Headline`, `Featured Photo`, `Story Content`, `Category & State`, `Author / Desk`, `More Options`).
  - Role-aware workflow actions: *Submit for Review*, *Publish / Update*, *Archive Post*, *Restore to Drafts*, *Set as Breaking Alert*, and *Delete Permanently*.
  - Built-in **Newsroom Dashboard**, **Breaking News Tool**, and **Presentation / Draft Preview** mode.
- **News SEO & Indexing**
  - Dedicated Google News sitemap (`/news-sitemap.xml`) for articles published in the last 48 hours (`hi`, IST `+05:30`).
  - Evergreen `/sitemap.xml` covering articles, categories, authors, and statutory pages.
  - `NewsArticle` + `BreadcrumbList` JSON-LD structured data on every story.
  - Full-site & category-level **RSS 2.0** feeds (`/rss.xml`, `/category/[slug]/rss.xml`).
  - Automated **IndexNow** submission (`/api/indexnow`) and `previous_slugs` `301` redirect handling.
- **Performance & Core Web Vitals**
  - On-demand ISR revalidation (`/api/revalidate`) secured via HMAC / `SANITY_REVALIDATE_SECRET`.
  - Devanagari-optimized typography (`Noto Serif Devanagari`, `Mukta`, `Archivo`, `Instrument Serif`) via `next/font/google` with `display: "swap"`.
  - CLS-locked image containers and ad slot wrappers (`AdSlot`).
- **Compliance, Trust & Security**
  - Statutory & accountability pages: `/about`, `/editorial-policy`, `/corrections-policy`, `/grievance-officer` (India IT Rules 2021), `/privacy-policy` (India DPDP Act & AdSense), `/terms`, `/disclaimer`, and `/contact`.
  - Dynamic `/ads.txt`, strict `robots.ts`, `/api/health` uptime endpoint, CSP & security headers, and GA4 scroll-depth tracking (`article_read_50`, `article_read_90`).

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Framework** | Next.js 16.4.6 (App Router, Turbopack) |
| **CMS** | Sanity Studio v6.26.0 (`next-sanity`) |
| **Styling** | Tailwind CSS v4 (Warm Paper Light / Charcoal Dark theme) |
| **Deployment** | Cloudflare Workers (`@opennextjs/cloudflare`) |
| **Language** | TypeScript |

---

## Project Structure

```text
src/
├── app/
│   ├── (site)/          # Public news routes, categories, authors, legal pages
│   ├── api/             # Revalidate, IndexNow, Draft Mode, Breaking, Health
│   ├── studio/          # Embedded Sanity Studio
│   ├── news-sitemap.xml/# 48h Google News XML sitemap
│   ├── rss.xml/         # Main Hindi RSS 2.0 feed
│   └── ads.txt/         # Dynamic AdSense ads.txt
├── components/          # UI, layout, SEO JSON-LD, analytics, ad slots
├── config/site.ts       # Centralized publication & legal config
├── lib/                 # Sanity client, GROQ queries, repository, SEO helpers
└── sanity/              # Schemas, document actions, structure, studio tools
```

---

## Local Development

1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Configure environment variables:**
   Copy `.env.example` to `.env.local` and fill in your Sanity, Cloudflare, and analytics keys (never commit `.env.local`).
3. **Run the development server:**
   ```bash
   npm run dev
   ```
4. **Verify typecheck, lint, and production build:**
   ```bash
   npm run typecheck && npm run lint && npm run build
   ```

---

## Community & Governance

- **Code of Conduct:** Please review [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md) before contributing.

---

## Copyright & License

**All Rights Reserved.**  
This website and its source code are **copyright protected** and **not available for copying, redistribution, or public reuse**. See [LICENSE](./LICENSE) for full terms.
