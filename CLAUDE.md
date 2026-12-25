# CLAUDE.md — Hicon Engineering Website Project

## Project status (as of 2026-12-25, end of day)

Stack: Next.js 15 App Router + TypeScript + Tailwind + Prisma (local Postgres on port 5433) + custom JWT admin auth.
Location: `D:\Hicon new`. Git-tracked locally (not pushed anywhere yet).

Admin login: `admin@hicon.co.in` / `Hicon@Admin2026` (CHANGE before any real deploy).

### Completed and committed
- **Initial build** (commit `2fd3e2f`): full public site (homepage, 23 products/6 categories, 5 industry pages, about/services/projects/downloads/blog, quote form + WhatsApp deep link) + admin CMS (leads CRM w/ CSV export, full CRUD for all content types, uploads, site settings, Admin/Editor/Viewer roles). Zero TS errors, clean production build, verified live.
- **Phase A — Core Web Vitals** (commit `d16b336`): priority/sizes on above-fold images, next/font confirmed already optimal, code-splitting (Framer Motion, admin markdown, zod validation) via dynamic imports, ISR (1hr revalidate) on `/products`, `/products/[slug]`, `/industries/[slug]`, AVIF/WebP + compress in next.config. Result: homepage first-load JS 192kB → 128kB (33% reduction).
- **Phase B — Technical SEO** (commit `0fac70f`): JSON-LD schemas — `Organization` (all pages), `LocalBusiness` (/contact), `Product` w/ key specs (23 product pages), `BreadcrumbList` (products/industries/blog), `BlogPosting` (3 posts). Canonical URLs strip query/trailing-slash. Sitemap has priority/changeFrequency/lastModified. Fixed soft-404s (e.g. `/about/constructor` was returning 200, now 404s properly). Twitter card tags confirmed present.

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

### Phase C — Programmatic City/Location Pages (next up, highest SEO impact for "India #1" goal)
Goal: capture local search intent across India (e.g. "insulated doors in Mumbai", "cold room doors Delhi", "clean room doors Hyderabad").
- Design a `CityPage` or reuse Industry/Product data model — generate pages like `/insulated-doors-in-mumbai`, `/cold-room-doors-delhi`, combining a product category + city.
- Also consider Industry+City combos (e.g. "Pharma Clean Rooms in Hyderabad") if scope allows.
- Needs: list of target cities (ask user which cities matter most — likely metros + Tier-2 where Hicon has done projects), on-page content template (not thin/duplicate — vary copy per city using real service-area facts, not fabricated local office addresses unless Admin provides them).
- Each city page needs its own canonical, OG tags, breadcrumb, and should appear in sitemap.
- Caution: Google penalizes thin/duplicate "doorway pages" — must have genuinely differentiated content per city (which cities Hicon serves, relevant case studies if any, local contact routing) not just city-name find/replace.

### Phase D — Content Infrastructure
- FAQ data model + `FAQPage` schema (flagged as missing in Phase B) — add FAQ section per product with schema markup.
- Blog: category pages, tag pages, author schema (posts currently have no byline — decide with user whether to add real author names).
- Comparison pages template (e.g. "PU vs PIR Panel") for high-intent search traffic.

### Phase E — Trust & Conversion Signals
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
