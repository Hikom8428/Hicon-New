# Hicon Engineering — Website + CMS

Public marketing site and admin CMS for Hicon Engineering Company (P) Limited.

**Stack:** Next.js 15 (App Router) · TypeScript · Tailwind CSS 3 · Framer Motion · Prisma 6 + PostgreSQL · custom JWT + database sessions (bcrypt) · Zod.

---

## Default admin login

| | |
|---|---|
| URL | `http://localhost:3000/admin/login` |
| Email | `admin@hicon.co.in` |
| Password | `Hicon@Admin2026` |

**Change this password (Admin → My Account) before the site is reachable by anyone else.**
To seed a different first account, set `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD` before the first seed.

---

## Before going live: verify this content

These were written or assumed during the build and are **not confirmed facts**.

| Item | Where to fix | Note |
|---|---|---|
| Counters: 15+ years, 1,200+ projects, 150+ cities, 95% on-time | Admin → Trust Stats | **Placeholders.** hicon.co.in only says "15 years" (date of that text unknown). The other three are invented. |
| Projects and case studies (6) | Admin → Projects | Illustrative. Each is labelled "Representative scenario" on the site; untick that only for a real project. |
| Product specifications | Admin → Products | PUF panel strength/U-values and hinged-door construction come from hicon.co.in. Temperature bands, thicknesses, capacities, speeds, lead equivalence etc. for other products are typical industry values. |
| Datasheet PDFs | Admin → Products / Downloads | Generated from the seeded specs. Replace with engineering-approved sheets. |
| WhatsApp number `917669954777` | Admin → Settings | The site's mobile number; confirm it has WhatsApp. |
| Director's message | Admin → Settings | Expanded from the short message on hicon.co.in; unsigned. |
| Testimonials and client names | Admin → Testimonials / Client Logos | Short excerpts from hicon.co.in. Confirm consent. "Logos" are plain text placeholders. |
| ISO 9001:2015 | Admin → Downloads | Stated on hicon.co.in; no certificate file was available. |
| Why-choose text, services, blog posts, CA/clean room copy | Admin / `src/app/(site)/page.tsx` | Newly written copy; check claims such as annual maintenance contracts. |

### Logo and images

- The site uses a new **placeholder wordmark** (`public/logo.svg`). The logo file on hicon.co.in reads "Hicons", which does not match the "HICON" badge on the products, so it was not used. It is kept at `public/images/brand/hicon-website-logo-original.png`. Upload the official logo in Admin → Settings.
- Product photos were taken from hicon.co.in and the company brochure. Most brochure photos are only about 200–300 px wide and look soft when enlarged; upload high-resolution originals.
- The reefer truck image is an illustration (no photo was available). No CAD files are seeded; upload them per product and the download link appears automatically.
- The master catalogue is the brochure published on hicon.co.in (`public/files/hicon-master-catalogue.pdf`).

---

## Local setup

Requirements: Node.js 20+ and PostgreSQL 14+ (local binaries, Docker, or a hosted database).

```bash
npm install
cp .env.example .env          # then set AUTH_SECRET
```

### Environment variables

| Name | Required | Purpose |
|---|---|---|
| `DATABASE_URL` | yes | PostgreSQL connection string |
| `AUTH_SECRET` | yes | 32+ random characters used to sign session cookies |
| `NEXT_PUBLIC_SITE_URL` | yes in production | Public origin for canonical URLs, sitemap, robots, OpenGraph. **Set before `npm run build`.** |
| `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD` | no | First admin account |
| `SEED_RESET` | no | `true` makes the seed replace CMS content |

Generate a secret: `node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"`

### Start PostgreSQL (pick one)

1. **Installed Postgres binaries:** `npm run db:start` (stop with `npm run db:stop`). Creates a private cluster in `./.postgres` on port **5433**; it does not touch any system Postgres service. Set `PG_BIN` if the binaries are not found. Run it again after a reboot.
2. **Docker:** `docker compose up -d` (same port and credentials). Provided but not exercised during the build, because the Docker daemon was not running.
3. **Neon / Supabase:** put their connection string in `DATABASE_URL`. For pooled connections use the direct (non-pooled) string when running migrations.

### Create tables, seed, run

```bash
npm run db:deploy     # apply migrations in prisma/migrations
npm run db:seed       # content + first admin (safe to re-run; keeps existing content)
npm run dev           # http://localhost:3000
```

`SEED_RESET=true npm run db:seed` (PowerShell: `$env:SEED_RESET="true"; npm run db:seed`) replaces all CMS content. Leads and admin users are kept.

After changing `prisma/schema.prisma`: `npx prisma migrate dev --name <change>`.

---

## Verification

```bash
npm run typecheck        # tsc --noEmit
npm test                 # unit tests (counter, validation, CSV, slugs, links)
npm run build && npm start
npm run verify           # crawl: links, images, files, anchors, SEO tags, sitemap, robots
node scripts/verify-admin.mjs   # auth, roles, CRUD on every resource, uploads, leads, settings
npm run verify:browser   # headless Edge: counters, console errors, quote form, admin UI, mobile
```

The last three need a running server (`BASE_URL` overrides `http://localhost:3000`). Run them **against a development or staging database only**: they create and delete records and leave uploaded test files in `public/uploads`. They use the default admin login unless `ADMIN_EMAIL` / `ADMIN_PASSWORD` are set. `BROWSER_CHANNEL=chrome` uses Chrome instead of Edge.

### Counters never stuck at 0

`src/components/site/CountUp.tsx` renders the real number on the server, drops to 0 only when the element is visible and the animation is starting (IntersectionObserver), and has a timer that forces the final value if animation frames are throttled. `countAt()` is unit-tested, and `verify:browser` checks four cases: JavaScript disabled, off-screen, animating on scroll, and already in view at load.

---

## Deployment

### Plain Node / VPS

```bash
npm ci
# set DATABASE_URL, AUTH_SECRET, NEXT_PUBLIC_SITE_URL
npm run db:deploy
npm run db:seed        # first deploy only
npm run build
npm start              # port 3000; keep alive with systemd or pm2
```

Put nginx or Caddy in front for HTTPS. Have it **overwrite** `X-Forwarded-For`, send `X-Forwarded-Proto` and `Host`, and allow 30 MB request bodies (`client_max_body_size 30m;`). Back up the database and `public/uploads`.

### Vercel

1. Push to Git and import the project.
2. Add a hosted Postgres (Neon, Supabase, Vercel Marketplace) and set `DATABASE_URL`, `AUTH_SECRET`, `NEXT_PUBLIC_SITE_URL`.
3. From your machine, pointed at that database: `npm run db:deploy && npm run db:seed`.
4. Deploy (build command `npm run build`).

> **Uploads do not work on Vercel as shipped.** Its filesystem is read-only and not persistent. Before using admin uploads there, reimplement `saveUpload` / `readUpload` in `src/lib/storage.ts` for Vercel Blob, S3 or R2 (also note Vercel's ~4.5 MB request body limit, which calls for direct-to-storage uploads for large files). Seeded images and PDFs work, since they are static files.

---

## Admin CMS

Dashboard · Leads (search, filter, status, notes, CSV, WhatsApp/email reply) · Products, Categories, Industries, Services · Projects, Gallery, Testimonials, Client Logos, Downloads, Blog · Trust Stats, Settings (hero, contacts, theme colours, section toggles, About text) · Users · My Account.

| Role | Can |
|---|---|
| Admin | Everything, including users |
| Editor | Manage content, settings and leads |
| Viewer | Read only (including lead data and CSV export) |

Notes: rich text is Markdown with preview (raw HTML is not rendered). Uploads accept JPG, PNG, WebP, GIF, PDF, DWG, DXF, MP4 up to 25 MB; SVG is excluded on purpose. Deleting a record does not delete its uploaded files. A category with products cannot be deleted.

### Code layout

- `src/lib/resources.ts` — one definition per CMS resource; forms, tables, validation and API are derived from it
- `src/app/api` — route handlers · `src/app/(site)` — public pages · `src/app/admin` — CMS
- `src/middleware.ts` — first auth gate; every page and API also checks the session and role in the database
- `prisma/` — schema, migrations, seed

---

## Decisions and known limitations

- **Auth:** custom JWT in an httpOnly, SameSite=Lax cookie backed by a `Session` table (8 h, revocable) instead of NextAuth.
- **Rate limiting** (login, quote form) is in memory, per server instance, and trusts `X-Forwarded-For`. Use a shared store and a trusted proxy at scale. Add a CAPTCHA if spam appears (a honeypot field is included).
- **Leads are not emailed.** They appear in the admin; add an SMTP/transactional-email hook in `src/app/api/leads/route.ts` if notifications are needed.
- **No self-service password reset**; an Admin resets it from Users. Keep at least two admin accounts.
- Public pages render per request so CMS edits show immediately; add caching if traffic grows.
- `npm audit` still reports advisories in the dependency trees of the Prisma CLI and build tooling; review before release and upgrade when patched versions exist.
- Not done: Lighthouse/performance tuning, screen-reader audit, analytics, cookie/privacy page, multi-language.
