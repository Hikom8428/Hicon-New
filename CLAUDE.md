# CLAUDE.md — Hicon Engineering Website Project

## Project status (as of 2026-12-25, end of day)

Stack: Next.js 15 App Router + TypeScript + Tailwind + Prisma (local Postgres on port 5433) + custom JWT admin auth.
Location: `D:\Hicon new`. Git-tracked locally (not pushed anywhere yet).

Admin login: `admin@hicon.co.in` / `Hicon@Admin2026` (CHANGE before any real deploy).

### Completed and committed
- **Initial build** (commit `2fd3e2f`): full public site (homepage, 23 products/6 categories, 5 industry pages, about/services/projects/downloads/blog, quote form + WhatsApp deep link) + admin CMS (leads CRM w/ CSV export, full CRUD for all content types, uploads, site settings, Admin/Editor/Viewer roles). Zero TS errors, clean production build, verified live.
- **Phase A — Core Web Vitals** (commit `d16b336`): priority/sizes on above-fold images, next/font confirmed already optimal, code-splitting (Framer Motion, admin markdown, zod validation) via dynamic imports, ISR (1hr revalidate) on `/products`, `/products/[slug]`, `/industries/[slug]`, AVIF/WebP + compress in next.config. Result: homepage first-load JS 192kB → 128kB (33% reduction).
- **Phase B — Technical SEO** (commit `0fac70f`): JSON-LD schemas — `Organization` (all pages), `LocalBusiness` (/contact), `Product` w/ key specs (23 product pages), `BreadcrumbList` (products/industries/blog), `BlogPosting` (3 posts). Canonical URLs strip query/trailing-slash. Sitemap has priority/changeFrequency/lastModified. Fixed soft-404s (e.g. `/about/constructor` was returning 200, now 404s properly). Twitter card tags confirmed present.
- **Phase C — Programmatic City/Location Pages** (commit `9652064`): 48 pages (6 product categories × 8 metros: Mumbai, Delhi NCR, Bangalore, Chennai, Hyderabad, Pune, Kolkata, Ahmedabad) at `/{category-slug}-in-{city-slug}` e.g. `/insulated-panels-in-mumbai`. Unique copy per page (`src/lib/cities.ts` city industrial/climate facts + `src/lib/locations.ts` per-category copy) to avoid thin/doorway content — no fabricated project counts or local offices. ISR 1hr, real 404 for bad combos, all 48 in sitemap, cross-linked from `/products` + `LocationLinks` component so nothing's orphaned. Verified: tsc clean, build succeeds (48 prerendered routes), sample routes 200 w/ distinct titles/copy, bad combos 404.
  - Deferred (not in scope): Industry×City combos, Tier-2 cities, real per-city case studies. A new Admin category needs copy added to `CATEGORY_COPY` in `locations.ts` or it won't get city pages (by design, avoids auto-thin-content).
- **Phase D — Content Infrastructure** (commit `36cb830`): FAQ section + `FAQPage` schema on all 23 product pages, content generated only from each product's own DB fields (`src/lib/product-faq.ts`) — no fabricated lead times/warranty/pricing. Blog category pages got dedicated crawlable routes (`/blog/category/[slug]`, old `?category=` 308-redirects there, added to sitemap). 4 static comparison pages (`/compare/[slug]`: PU vs PIR, PUF vs Rockwool, sliding vs hinged doors, manual vs automatic sliding doors) with generic industry-standard facts only, no Hicon-specific claims, linked from product listing/detail pages. Blog byline intentionally unchanged (Organization stays schema.org author, per user decision). No new Tag model (categories only, per user decision). Verified: tsc clean, build succeeds, 7/7 tests pass, live-tested FAQPage schema + blog category/compare 200s and 404s, sitemap has all new URLs.

### How to run locally
```
cd "D:/Hicon new"
npm run db:start      # local Postgres, port 5433
npm run build          # or npm run dev for hot reload
npm start              # production server on :3000
```
Demo tunnel (if still active): check `cloudflared.log` or re-run:
`"/c/Program Files (x86)/cloudflared/cloudflared" tunnel --url http://localhost:3000`

## PENDING WORK — resume these next, in order

User's instruction: "pehle wise one by one complete karo" — do NOT skip ahead or parallelize; finish one phase, verify (tsc + build + site crawl), commit, THEN start the next.

### Phase E — Trust & Conversion Signals (next up)
- AggregateRating/Review schema — ONLY once real testimonials/reviews exist (do not fabricate ratings).
- Mobile-first real-device audit.
- ISO cert display with schema markup (once real certs uploaded via Admin).
- Reviews/ratings UI component.

### Phase F — Monitoring & Launch Prep
- Google Search Console + Bing Webmaster verification tags.
- Core Web Vitals monitoring (Vercel Analytics or PageSpeed API) once deployed.
- Run actual Lighthouse / Google Rich Results Test once live on a real domain (can't validate meaningfully against localhost).
- Set `NEXT_PUBLIC_SITE_URL` to the real production domain before final deploy (currently localhost — affects canonical/sitemap/JSON-LD).

## Known pre-launch TODOs (flagged by build, still open)
- Real Hicon logo (placeholder "HICON" wordmark in use) — user will upload via Admin.
- Real high-res product/installation photos — user will upload via Admin.
- Reefer truck real photo (currently illustration).
- Stats numbers (1,200+ projects, 150+ cities, 95% on-time) are placeholder — need real verified figures.
- Testimonials/client names/logos taken from hicon.co.in — need consent confirmation.
- WhatsApp number +91 76699 54777 — confirm it's active on WhatsApp.
- Vercel deploy will NOT support local `/public/uploads` file storage — needs S3/Vercel Blob if going that route. VPS/Hostinger deploy works as-is with local storage.
- `npm audit`: 4 high advisories in Prisma tooling deps — fixing needs a breaking Prisma upgrade, not done yet.
- CAD/DWG files not seeded (only images + PDFs).
- Product `offers`/`review`/`aggregateRating` schema data doesn't exist — no rich results (price/rating stars) in Google until real data is added.

## Deployment plan (when user is ready — NOT yet, explicitly told to stay local)
User has a Hostinger account (second ID) with a plan supporting 5 live apps, wants Node.js deployment there. Wait for user to provide: app folder path / hPanel Node.js app config, Node version available, startup command expectations, and confirm whether Hostinger plan includes Postgres or whether to point at an external Postgres (Neon/Supabase) — shared hosting plans typically only offer MySQL.

## Working conventions established in this project
- Every phase: write a `PHASE_X_SPEC.md`, run `claude -p "$(cat PHASE_X_SPEC.md)" --dangerously-skip-permissions --max-turns 200` as a background process, then INDEPENDENTLY verify (`npm run typecheck`, `npm run build`, smoke-test routes) before trusting the agent's self-report, then `git add -A && git commit`, then delete the spec/log scratch files before committing.
- Kill stale `node.exe` processes before rebuilding — Windows file-locks `.prisma\client\query_engine-windows.dll.node` if an old dev/prod server is still holding it, causing `EPERM` on `prisma generate`.
- Don't fabricate data (stats, reviews, addresses) — leave fields out or flag them rather than inventing numbers.
