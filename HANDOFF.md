# UK Innovation Academy — Project Handoff

**Repo**: `git@github.com:bontester03/rktrainingwebapp.git` (branch `main`)
**Deploy**: Railway service `rktrainingwebapp` in project `adventurous-creativity`
**Local path**: `c:\Users\SIDDHARTHA\Downloads\Rakan training website`

## What it is

Public marketing site for "UK Innovation Academy" (training / cert provider) backed by a Postgres CMS with an Angular Material admin panel. Three layers in one repo:

1. **Public frontend** — `index.html`, `styles.css`, `data.jsx`, `components.jsx`. React 18 + Babel-in-browser (no build step). On load, `data.jsx` fetches `/api/*` and `/api/content`, populates `window.UIA_DATA`, then `index.html` renders `<App>`. Every component reads from `window.UIA_DATA` at render time.

2. **Backend** — `server.js` + `start.js` + `seed.js` + `prisma/schema.prisma`. Express + Prisma + Postgres. Boots on `PORT`, then async-seeds DB (idempotent — only inserts if table empty). JWT auth (`POST /api/admin/login`). Generic CRUD via `crud(modelName)` factory. Site content as key/JSON singletons via `/api/content/:key`. Contact submissions endpoint.

3. **Admin** — `admin/` Angular 17 standalone app. Built into `admin/dist/admin/browser/` and served at `/admin/*` by the same Express process. Custom Material theme matching brand `#2D5BFF` primary / `#E89A3D` accent, Schibsted Grotesk + Inter. Generic CRUD page driven by `admin/src/app/core/entity-configs.ts`. JSON editor for content singletons. JWT in localStorage with HTTP interceptor.

## Entities (Prisma models)

`Course`, `Category`, `Module`, `Post`, `Faq`, `Plan`, `SiteContent` (key/JSON), `ContactSubmission`, `AdminUser`. See `prisma/schema.prisma`.

## Site content keys (singletons in `SiteContent` table)

`brand`, `nav`, `hero`, `trust`, `sections` (per-section eyebrow / headline / subhead), `about`, `contact`, `business`, `cta`, `certShowcase`, `footer`. Seeded in `seed.js`.

## Required env vars on Railway

- `DATABASE_URL` — link the Postgres add-on
- `JWT_SECRET` — any long random string
- `ADMIN_EMAIL`, `ADMIN_PASSWORD` — only used on first seed; defaults `admin@uia.local` / `changeme123`
- `NODE_OPTIONS=--max-old-space-size=2048` — likely needed; Angular build is memory-hungry

## Build / start (Nixpacks auto-detects)

```
npm install              # also runs `prisma generate` (postinstall)
npm run build            # builds admin: cd admin && npm install && ng build
npm start                # node start.js → prisma db push (if DATABASE_URL) → server.js
```

## API surface

- `GET/POST/PUT/DELETE /api/{courses|categories|modules|posts|faqs|plans}` — mutations require `Authorization: Bearer <jwt>`
- `GET /api/content` (all), `GET/PUT /api/content/:key`
- `POST /api/contact` (public), `GET/DELETE /api/contact-submissions/*` (auth)
- `POST /api/admin/login` → `{ token, email }`, `GET /api/admin/me` (auth)

## Status / known issues

- ✅ All code committed to `main`. Latest commit `6db4451`.
- ⚠️ **Railway deploy was returning "Application failed to respond"** before the admin panel commit. Never got logs to diagnose. Defensive fix in `a48d097` (bind PORT before seeding, added Prisma `binaryTargets` for `debian-openssl-3.0.x` and `linux-musl-openssl-3.0.x`). Likely cause: Postgres not yet provisioned/linked.
- ⚠️ **Postgres add-on not yet added on Railway** by user. Without it, API returns errors and frontend renders empty.
- ⚠️ **Angular build may OOM** on Railway free tier — set `NODE_OPTIONS` or upgrade plan.
- ❌ No image upload (admin enters image URLs only).
- ❌ No password reset / multi-admin / role-based access.
- ❌ No tests.
- ❌ No CI/CD beyond Railway auto-deploy on push.

## Suggested next steps

1. Get Railway deploy green: provision Postgres, link `DATABASE_URL`, set other env vars, verify `/api/courses` returns seeded data, verify `/admin/` loads and login works.
2. Add basic image upload (Railway Volumes or Cloudinary) for course thumbnails.
3. Replace Babel-in-browser frontend with a proper Vite + React build for performance.
4. Add validation on backend (zod) — current `crud()` accepts arbitrary body.
5. Tests (vitest for backend, Angular harness for admin).

## Commit log (most recent first)

- `6db4451` Add Angular Material admin panel with brand-matched theme
- `a48d097` Make boot resilient: bind PORT first, add Prisma binary targets for Railway
- `c666365` Make frontend fully dynamic — fetch all content from API
- `cf3ac72` Add Prisma + Express API backend with seed data and admin auth
- `6ac6120` Polish theme: ambient hero glows, refined shadows, gradient CTA/cert
- `8ac4595` Replace serve with zero-dep Node static server
- `99e83d4` Add static server config for Railway deploy
- `2ae2989` Add project files
- `f6badbb` first commit
