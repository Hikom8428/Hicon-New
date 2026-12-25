# Build Task: Hicon Engineering Company — Production Website + CMS Admin Panel

You are building a complete, production-ready project from scratch in the current directory (`D:\Hicon new`, currently empty). Work autonomously end-to-end: scaffold, implement, seed, build, and verify. Do not stop to ask questions — make sensible decisions and document them in README.md. This is a long task; keep working through many turns until genuinely done and the build passes.

## Company
Hicon Engineering Company (P) Limited (hicon.co.in). Tagline: "Door to the World – Pioneers in Insulated Doors and Panels". India's leading manufacturer of Insulated Doors, Cold Rooms, Clean Rooms, OT Doors, Docking Solutions, and Reefer Trucks.

## Brand
Before coding, fetch hicon.co.in (WebFetch/web tools if available, otherwise use sensible industrial-engineering brand colors: deep industrial blue #0B3C6B primary, steel/safety orange #E8631C accent, dark neutral #1A1F26, clean white/light gray backgrounds #F7F9FB) and set up Tailwind theme tokens / CSS variables for primary, secondary, accent, neutral-dark, and background. Keep UI clean, high-contrast, engineer-friendly (reference styles: Hormann, ASSA ABLOY, Kingspan, Hikom.in). If you can download the real Hicon logo, place it at /public/logo.svg or .png; otherwise create a clean placeholder wordmark logo component using the brand colors and note this clearly in README.

## Tech stack (required)
- Next.js 14+ App Router, TypeScript, Tailwind CSS, Framer Motion for subtle animations
- Prisma ORM with PostgreSQL (use SQLite as the LOCAL dev fallback is NOT acceptable — use Postgres via `DATABASE_URL` env var; for local dev use a `docker-compose.yml` with a Postgres service, OR clearly document how to point at Neon/Supabase). Prisma schema must be fully normalized and support everything in the Admin Panel spec below.
- Auth: NextAuth.js (credentials provider) OR custom JWT + httpOnly session cookies with bcrypt password hashing — protect all `/admin` routes via middleware. Use Zod for all input validation (forms + API routes).
- File uploads: local `/public/uploads` storage (images, PDFs, CAD/DWG) via a clean upload API route, structured so it could later swap to S3.
- next-sitemap or hand-rolled `sitemap.xml` + `robots.txt`, OpenGraph + Twitter meta tags on every page.

## Part 1 — Public website
Build every section/page described below. Use real, realistic seeded content (no lorem ipsum placeholders in visible copy — write actual industrial B2B copy for Hicon).

1. Sticky glassmorphism navbar: logo left; center mega-menu nav — About Us (Overview, Mission & Vision, Values, Director Message, Certifications), Solutions by Industry (mega-menu: Pharma & Clean Rooms, Hospitals & OT, Cold Chain & Food Processing, Warehousing & Docking, Transport/Reefer), Products (mega-menu by category), Services, Projects & Gallery, Downloads, Blog/Knowledge Hub; right: "Request a Quote" primary CTA + WhatsApp/phone quick icon.
2. Homepage: Hero (headline "Precision-Engineered Insulated Doors & Panels for Cold Chain, Clean Rooms & Healthcare", subtext, 2 CTAs: Request a Quote / Download Master Catalogue) → Animated trust-stat counters (Years of Experience, Projects Delivered, Pan-India Cities, On-Time Delivery %) driven from DB via Admin, counters must animate correctly on scroll into view and NEVER get stuck at 0 (use intersection observer + guard against hydration/race issues; write a test or manual check and note it in README) → Explore by Industry cards (4-5, linking to filtered product views) → Tabbed product catalog (All | Insulated Panels | Cold Room Doors | Clean Room & OT | Industrial & High-Speed | Docking | Reefer Trucks) with cards showing image, spec badge (e.g. "+25°C to -40°C", "50-150mm"), summary, View Specs / Get Quote buttons → Why Choose Hicon → Featured Projects & client logo marquee + 3 case studies (Problem → Solution → Outcome) → Quote/Requirement Estimator form (industry, product category + door/panel type, width×height mm, temp requirement optional, name, company, phone, city, message) that POSTs to DB, appears in Admin Leads, and builds a prefilled WhatsApp deep link → Footer (company info, quick links, product categories, dynamic contact info from Admin, floating WhatsApp widget).
3. Dynamic product detail pages `/products/[slug]`: image gallery, quick spec table (temp range, thickness, insulation core PU/PIR/Rockwool, door operation manual/automatic, material/finish), download zone (datasheet PDF, brochure, CAD/DWG — only show links that exist), sticky "Get Quote for This Product" CTA that prefills the quote form, related products.
4. Seed the full Hicon product lineup with realistic specs: PUF Panels (50-150mm, PU/PIR), Rockwool Panels, Hinged Doors (Chiller/Freezer/Blast Freezer), Horizontal Sliding Doors manual & automated (Chiller/Freezer/Blast Freezer, +25°C to -40°C), Clean Room Doors, Medical/OT Doors, X-Ray/Lead Lined Doors, Display Glass Doors, CA Doors & Inspection Windows, Insulated Flip-Flap Doors, High Speed Doors, Dock Levellers, Dock Shelters, Overhead Sectional Doors, Reefer Trucks. Organize into logical categories.

## Part 2 — Admin CMS (`/admin`, auth-protected)
1. Dashboard: totals (leads, products, active blogs), recent quote requests, quick actions.
2. Leads/Quote Requests CRM: list with product/industry/dimensions/city/phone/date, status (New/Contacted/Quoted/Closed), search+filter, CSV export, one-click WhatsApp/email reply links.
3. Products & Categories manager: full CRUD, reorder, featured/active toggles, dynamic key-value spec builder, multi-image + PDF/brochure/CAD upload per product, SEO meta title/description per product.
4. Homepage & Site Settings CMS: logo, theme color toggles, hero title/subtitle/media/CTAs, stat numbers, contact details (phone/WhatsApp/email/addresses/map embed/social), section on/off toggles.
5. Industry/Solutions manager: CRUD industries + linked products.
6. Projects/Gallery/Testimonials manager: photo gallery + video links (YouTube/MP4), case studies, client logos, testimonials.
7. Downloads & Certifications manager: master catalogue, ISO certs, technical PDFs.
8. Blog/SEO manager: markdown/rich-text editor, slug, thumbnail, category, publish status, SEO tags.
9. Users/Admin settings: change password, add sub-admins with Editor/Viewer roles.

All CRUD must be backed by real working API routes (Next.js route handlers or server actions) hitting the real Prisma/Postgres DB — no mocked data in the admin once seeded.

## Deliverables & verification (do this yourself, do not just claim it)
1. `prisma/schema.prisma` fully modeling: Products, Categories, Industries, Leads, SiteSettings, Stats, Testimonials, Projects/CaseStudies, GalleryItems, ClientLogos, Downloads/Certifications, BlogPosts, AdminUsers (roles), Sessions.
2. `prisma/seed.ts` — full realistic Hicon product/category/industry/testimonial/stats/case-study data + ONE default admin account. Run it and confirm it seeds successfully against a real local Postgres (spin one up via docker-compose if docker is available on this machine; if not, use a cloud free Postgres you can provision, or fall back to `pg` via `sqlite`-compatible driver only as last resort and clearly flag that limitation).
3. Run `npx tsc --noEmit` and fix every TypeScript error — zero errors required.
4. Run `npm run build` and get it to a clean successful production build — fix every build error.
5. Manually trace: no broken image srcs (every <Image>/<img> must resolve to a real file or seeded URL), no broken internal links, counters never stuck at 0 (describe how you verified, e.g. via a script or by reading the component logic).
6. `sitemap.xml`, `robots.txt`, OpenGraph tags present and working.
7. Write a clear `README.md`: setup steps, env vars needed, how to run Postgres (docker-compose or provider), seed command, dev command, build/deploy steps for Vercel AND a plain Node/VPS target, and the DEFAULT ADMIN LOGIN CREDENTIALS clearly labeled.

## Working constraints
- Full autonomy granted in this directory: create/edit any files, run any shell commands, install any npm packages, run npx/prisma CLI, start/stop local docker/postgres, run builds. This directory is a brand-new isolated project — nothing else on the machine should be touched.
- Prioritize finishing a genuinely working, buildable project over partial polish on every single page. If you must cut scope under turn/time pressure, cut deepest in this order last-to-first: (a) exhaustive visual polish/animation nuance, (b) number of blog posts/case studies beyond 2-3 samples, (c) never cut: working auth, working CRUD, working seed, clean build, zero TS errors.
- At the end, print a final summary: what was built, what commands to run it, the admin login, and any known limitations or TODOs.
