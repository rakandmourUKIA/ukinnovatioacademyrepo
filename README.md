# UK Innovation Academy — Monorepo

Production website + headless CMS + customer enrolment system, deployed at
`https://ukinnovationacademy.co.uk`.

## Customer Accounts Temporarily Paused

Public sign-in, registration, password recovery and customer dashboards redirect
to `/courses`. Customer account and online enrolment API endpoints return HTTP
503 with code `customer_accounts_paused`, including requests from existing
customer sessions. No existing records are removed or migrated.

Admin access remains available at `/admin/login`; `/api/auth/*` and
`/api/admin/*` are unaffected. Contact and course-enquiry forms still accept and
store submissions; this account pause does not disable all personal-data collection.

The pause is implemented by `CustomerAccountsPausedMiddleware`, the public route
redirects and removal of account/enrolment controls. Re-enabling accounts requires
a coordinated frontend/backend code change and a fresh security/privacy review.

A single repository ships three services:

| Service | Tech | Purpose |
|---|---|---|
| `api/` | ASP.NET Core 8 (Linux container), EF Core 8, Npgsql, JWT bearer auth, Serilog | REST API, block-based CMS, dual-role auth, admin + customer surfaces |
| `web/` | Angular 19 (standalone components, signals, lazy routes), Angular Material, ngx-quill | Public site, public CMS-driven pages, customer account portal, admin SPA |
| Postgres 16 | Railway-managed in prod, `postgres:16-alpine` locally | Single relational store for everything |

The codebase is opinionated: each backend layer is a separate csproj with explicit
boundaries; the frontend is split into `core/` (services, auth, interceptors),
`shared/` (reusable presentational components/pipes), `features/` (route-level
pages) and `admin/` (auth-gated SPA hosted at `/admin/*`). The CMS is block-
based rather than field-based, which means new pages compose existing
renderers instead of requiring new code.

---

## 1. Repository layout

```
api/
├─ src/
│  ├─ Rakan.Domain/                     # POCO entities, value primitives, no deps on EF/ASP.NET
│  │  ├─ Common/Entity.cs               # base: Id (Guid), CreatedAtUtc, UpdatedAtUtc
│  │  └─ Entities/                      # Course, Category, TickerItem, ContentPage,
│  │                                    # PageContent (legacy CMS), Person, Customer,
│  │                                    # Enrollment, CourseEnquiry, ContactSubmission, User
│  ├─ Rakan.Application/                # Abstractions + DTOs + request/response records
│  │  ├─ Abstractions/                  # IApplicationDbContext, IJwtTokenService, IPasswordHasher
│  │  ├─ Auth/                          # Admin login DTOs
│  │  ├─ Customers/                     # Customer + Enrollment DTOs and requests
│  │  ├─ Courses/                       # Course + CourseEnquiry DTOs and requests
│  │  ├─ Pages/                         # Legacy field-form CMS DTOs
│  │  ├─ ContentPages/                  # Block-based CMS DTOs
│  │  └─ People/                        # Our People DTOs
│  ├─ Rakan.Infrastructure/             # EF Core DbContext, configurations, BCrypt hasher,
│  │  ├─ Persistence/                   # JWT service, raw-SQL migrations, idempotent seeder
│  │  │  ├─ ApplicationDbContext.cs
│  │  │  ├─ Configurations/             # Per-entity IEntityTypeConfiguration<T>
│  │  │  └─ DatabaseSeeder.cs           # CREATE TABLE IF NOT EXISTS + idempotent inserts
│  │  ├─ Auth/                          # JwtOptions, JwtTokenService, BCryptPasswordHasher
│  │  └─ DependencyInjection.cs         # AddInfrastructure(IConfiguration)
│  └─ Rakan.Api/                        # Composition root + REST controllers + Swagger
│     ├─ Controllers/                   # AuthController (admin), CustomerAuthController,
│     │                                 # CoursesController, ContentPagesController,
│     │                                 # EnrollmentsController, etc.
│     ├─ Program.cs                     # Bootstrap, JWT bearer config, seeder w/ try-catch
│     └─ Dockerfile                     # Multi-stage SDK→ASP.NET runtime
├─ tests/Rakan.Tests/                   # xUnit
└─ RakanTraining.sln

web/
├─ src/app/
│  ├─ app.config.ts                     # provideRouter / HttpClient / Quill / animations
│  ├─ app.routes.ts                     # Lazy routes; fixedSlug-driven /about, /services, ...
│  ├─ core/
│  │  ├─ auth/                          # Admin AuthService + interceptor
│  │  ├─ customer-auth/                 # CustomerAuthService, guard, EnrollmentsService
│  │  └─ services/                      # CatalogService, ContentPagesService, ContactService
│  ├─ shared/                           # SafeHtmlPipe, CustomSectionsComponent
│  ├─ blocks/                           # 11 block renderers + dispatch + type registry + templates
│  ├─ layout/                           # SiteHeader, SiteFooter (admin uses its own shell)
│  ├─ features/                         # Route-level pages (home, courses, course-detail,
│  │                                    # content-page, account/*, dashboard, our-people, …)
│  └─ admin/                            # Auth-guarded /admin SPA with sidebar shell
│     ├─ shell/                         # Sidebar + topbar
│     ├─ pages/                         # Legacy field-form CMS editor
│     ├─ content-pages/                 # Block-based CMS editor + live preview + templates
│     ├─ courses/                       # Course CRUD with image upload
│     ├─ categories/                    # Category CRUD
│     ├─ people/                        # Our People CRUD
│     ├─ ticker/                        # Top-strip ticker CRUD
│     ├─ course-enquiries/              # Enquiry inbox
│     ├─ enrollments/                   # Approve/reject + coupon dialog
│     ├─ submissions/                   # Contact form inbox
│     └─ help/                          # In-app admin guide
└─ Dockerfile                            # Multi-stage Node build → Nginx static + /api proxy

docker-compose.yml                      # postgres + api + web for local dev
```

---

## 2. Backend architecture

The API follows a thin clean-architecture split, but only across **four projects**:

```
Rakan.Domain  ──  Rakan.Application  ──  Rakan.Infrastructure  ──  Rakan.Api
   POCOs           Abstractions/DTOs       EF + JWT + seeder        Controllers + DI
```

- `Domain` has zero external references — entities derive from `Entity` (Id +
  CreatedAtUtc + UpdatedAtUtc). Concurrency/auditing is handled in
  `ApplicationDbContext.SaveChangesAsync` (sets `UpdatedAtUtc` on `Modified`
  entries).
- `Application` declares `IApplicationDbContext`, `IJwtTokenService`,
  `IPasswordHasher`, plus the **`record` DTOs** used in HTTP payloads.
- `Infrastructure` provides the concrete `ApplicationDbContext`,
  `JwtTokenService`, `BCryptPasswordHasher`, runs idempotent raw-SQL schema
  setup, and seeds dev data only when target rows are absent.
- `Api` is the composition root and HTTP surface — controllers depend only on
  `IApplicationDbContext` and abstractions.

### 2.1 Persistence

EF Core 8 + Npgsql 8.0.10 with **explicit per-entity `IEntityTypeConfiguration<T>`**.
No code-first migrations are committed — schema is enforced via raw idempotent
SQL in `DatabaseSeeder.EnsureRequiredTablesAsync`, written with
`CREATE TABLE IF NOT EXISTS` and `ALTER TABLE … ADD COLUMN IF NOT EXISTS`.
This makes deploys safe against any existing prod schema state.

`DatabaseSeeder.SeedAsync` is invoked from `Program.cs` inside a `try/catch` so a
transient seeding failure logs but does not crash the API — Railway crash-
loop prevention.

#### Tables (current schema)

| Table | Purpose |
|---|---|
| `users` | Admin accounts (BCrypt-hashed). Single role: `Admin`. |
| `customers` | Public-site account holders (Name, Email, DateOfBirth, Mobile, BCrypt PasswordHash). Unique email. |
| `enrollments` | Customer enrolment requests. Denormalised customer + course context. Status `pending`/`approved`/`rejected`, `CouponCode`, `AdminNote`, `DecidedAtUtc`. Unique `(CustomerId, CourseId)` — re-applying resets to pending. |
| `courses` | Course catalogue. `Title`, `Slug` (unique), `Tagline` (short, plain), `Summary` (long, rich HTML), `Category`, `Price`, `DurationHours`, `IsFeatured`, `ShowPrice`, `ImageUrl` (data-URL JPEG, client-resized). |
| `course_enquiries` | Per-course enquiry form submissions. Indexed by `CourseId` + `CreatedAtUtc`. |
| `categories` | Course categories (filter sidebar). Unique slug. |
| `ticker_items` | Top-strip marquee content. |
| `content_pages` | Block-based CMS. `Slug` (unique), `Title`, `Status` (`draft`/`published`), `Template`, `SeoTitle`, `SeoDescription`, `BlocksJson` (opaque JSON array of typed blocks). |
| `page_contents` | Legacy field-form CMS — key/value JSON per `PageKey`. Coexists with `content_pages` during the migration window. |
| `people` | Our People (Name, Role, Bio, ImageUrl, SortOrder). |
| `contact_submissions` | `/contact` form submissions. |

Image uploads are stored as **base64 data URLs** in the row itself — no
filesystem or S3 dependency. Client-side resizing on upload (canvas
`drawImage` → `toDataURL('image/jpeg', 0.85)`) caps blob size: course
images max 1200px wide, person photos max 800px wide.

### 2.2 Authentication

**Two coexisting auth surfaces** sharing the same JWT bearer scheme:

| Surface | Endpoint | Role claim | Lifetime |
|---|---|---|---|
| Admin login | `POST /api/auth/login` | `Admin` | `Jwt:ExpiryMinutes` (default 120) |
| Customer register / login | `POST /api/customer-auth/{register,login}` | `Customer` | `Jwt:ExpiryMinutes` |
| Password reset (step 1) | `POST /api/customer-auth/verify-identity` | `PasswordReset` | 10 minutes |
| Password reset (step 2) | `POST /api/customer-auth/reset-password` | n/a (consumes reset token) | — |

Tokens are signed with HS256 using `Jwt:Secret` (validated ≥32 chars at
startup; the API refuses to start with a weaker secret). Issuer / audience /
lifetime validation enabled with default `ClockSkew = 15s`.

**Authorisation model**: every admin endpoint is `[Authorize(Roles = "Admin")]`,
every customer endpoint is `[Authorize(Roles = "Customer")]`. A Customer JWT
cannot reach admin write endpoints — verified by lifting `[Authorize]` to
role-scoped attributes across `CoursesController`, `CategoriesController`,
`TickerController`, `ContentPagesController`, `PagesController` (legacy),
`PeopleController`, `ContactController`, `CourseEnquiriesController` and
`EnrollmentsController` (admin half).

**Password reset (no email service yet)**: customer submits
`{name, email, dateOfBirth}`; backend matches against `customers` (email exact,
name case-insensitive, DOB exact), and on success issues a short-lived JWT
with `role: PasswordReset`. The reset endpoint validates that token + applies
the new password. The reset token can only authorise the reset; it cannot
authenticate ordinary API calls (every other `[Authorize(Roles=...)]` rejects it).

Passwords hashed with `BCrypt.Net-Next` (work factor default).

### 2.3 Controllers — full surface

#### Public reads (no auth)
- `GET /api/courses` — list courses
- `GET /api/courses/{id:guid}` — fetch by id
- `GET /api/courses/by-slug/{slug}` — fetch by slug (used by course detail page)
- `GET /api/categories`
- `GET /api/ticker`
- `GET /api/people`
- `GET /api/content-pages/by-slug/{slug}` — published-only
- `GET /api/pages/{key}` — legacy field-form CMS read
- `POST /api/contact` — contact form submission
- `POST /api/courses/{slug}/enquiries` — per-course enquiry submission

#### Customer-authenticated (`role: Customer`)
- `POST /api/customer-auth/register`
- `POST /api/customer-auth/login`
- `POST /api/customer-auth/verify-identity` → returns reset token
- `POST /api/customer-auth/reset-password` (consumes reset token)
- `GET  /api/customer-auth/me`
- `POST /api/enrollments` — request enrolment for a course slug
- `GET  /api/enrollments/me` — my requests

#### Admin-authenticated (`role: Admin`)
- `POST /api/auth/login`
- `POST/PUT/DELETE /api/courses` and `/api/courses/{id}`
- `POST/PUT/DELETE /api/categories`
- `POST/PUT/DELETE /api/ticker`
- `POST/PUT/DELETE /api/people`
- `POST/PUT/DELETE /api/content-pages`
- `GET  /api/content-pages` — full list incl. drafts
- `PUT  /api/pages/{key}` — legacy field-form CMS write
- `GET  /api/contact/submissions`
- `GET  /api/course-enquiries` and `DELETE /api/course-enquiries/{id}`
- `GET  /api/admin/enrollments`
- `PATCH /api/admin/enrollments/{id}` — approve / reject + coupon + note
- `DELETE /api/admin/enrollments/{id}`

### 2.4 CMS — block model

A `ContentPage.BlocksJson` is an ordered JSON array of typed blocks:

```jsonc
[
  { "id": "uuid", "type": "hero",      "content": { "titleLine1": "…", "lead": "<p>…</p>", … } },
  { "id": "uuid", "type": "stats",     "content": { "items": [{ "num": "2011", "label": "…" }, …] } },
  { "id": "uuid", "type": "pillars",   "content": { "items": [{ "title": "…", "bullets": "…\n…" }, …] } },
  { "id": "uuid", "type": "ctaStrip",  "content": { "titleLine1": "…", "primaryCtaLabel": "…", … } }
]
```

The server treats `BlocksJson` as opaque text — schema is owned and
validated client-side. This lets new block types ship as a pure frontend
change without backend coordination.

Eleven block kinds (`web/src/app/blocks/block-types.ts`):

| Kind | Renderer | Notes |
|---|---|---|
| `hero` | HeroBlock | Eyebrow, two-line title, lead, primary/secondary CTA, optional image |
| `richText` | RichTextBlock | Quill output, configurable max-width (narrow/default/wide) |
| `twoColumn` | TwoColumnBlock | Two side-by-side rich-text columns |
| `stats` | StatsBlock | 4-up grid; auto-shrinks for 2/3 items |
| `cards` | CardsBlock | Responsive 3-up grid, images + CTA per card |
| `pillars` | PillarsBlock | Numbered pillars, count-aware column auto-layout (3→3, 4→2, 5–6→3) |
| `faq` | FaqBlock | `<details>` accordion |
| `ctaStrip` | CtaStripBlock | Dark CTA band with two buttons |
| `featuredCourses` | FeaturedCoursesBlock | **Data-driven**: live fetch from `/api/courses`, optional `featuredOnly`, configurable limit |
| `ourPeople` | OurPeopleBlock | **Data-driven**: live fetch from `/api/people` |
| `contactForm` | ContactFormBlock | **Data-driven**: renders the contact form POSTing to `/api/contact` |

The dispatch component `BlockRendererComponent` switches on `block.type` —
adding a new block kind is: define the content interface, add a palette
entry, write the renderer, write the per-kind admin form, add the switch arm.

Seven page templates (`templates.ts`) are preset block compositions:
**Blank**, **Content page**, **About**, **Service / Programme**, **Landing
page**, **FAQ page**, **Partner page**. Used by the "New page" picker —
each returns a fresh `AnyBlock[]` with new UUIDs so two pages from the same
template never share block IDs.

The seven hardcoded routes (`/about`, `/services`, `/partner`,
`/consultancy`, `/faq`, `/our-people`, `/contact`) are repointed in
`app.routes.ts` to `ContentPageComponent` with `data: { fixedSlug: '...' }`.
The same component handles `/p/:slug` for admin-created pages — the slug is
either from route data (fixed) or from the URL parameter (dynamic).

The seeder creates the 7 standard `content_pages` rows idempotently per
slug — admin edits are never overwritten on boot.

### 2.5 Course structure

Each course has both a short **`Tagline`** (plain, ≤320 chars) and a long
**`Summary`** (rich HTML, `text` column). Cards show the tagline (or a 30-
word truncation of the summary if tagline is empty); the detail page at
`/courses/{slug}` renders the full Summary through Quill output piped via
`SafeHtmlPipe`. The detail page reuses the rich `.rich-block` styling so
admin formatting (headings, lists, links, italic / bold, colour, font size)
flows through faithfully.

### 2.6 Enrolment workflow

```
Public site:        Anonymous → /courses/{slug} → "Request enrolment"
                    ┊
                    ▼ (intercept if not authed)
Login / Signup ─→ Customer JWT stored in `rakan.customer.token`
                    ┊
                    ▼ POST /api/enrollments {courseSlug}
DB row: status='pending', CustomerId+CourseId unique
                    ┊
                    ▼ Customer sees on /dashboard
                      status pill: "Pending review"
                    
Admin /admin/enrollments:
   - Filter chips: All / Pending / Approved / Rejected (with counts)
   - Per-row Approve/Reject dialog → captures CouponCode + AdminNote
                    ┊
                    ▼ PATCH /api/admin/enrollments/{id}
DB: status='approved'|'rejected', CouponCode, AdminNote, DecidedAtUtc=now()
                    ┊
                    ▼ Customer refreshes /dashboard
                      status pill: "Approved" + copyable coupon code +
                      optional admin note
```

A second request for the same course resets the row back to `pending`
rather than creating a duplicate (the unique index forbids that).

---

## 3. Frontend architecture

Angular 19, **standalone components only**, signals for state, lazy
component loading for every route. No NgModules.

### 3.1 Routing

`app.routes.ts` is the single root. Three categories of routes:

1. **Hardcoded but block-rendered** — `/about`, `/services`, `/partner`,
   `/consultancy`, `/faq`, `/our-people`, `/contact` all load
   `ContentPageComponent` with `data: { fixedSlug: '<slug>' }`.
2. **Dynamic CMS** — `/p/:slug` resolves any admin-created page.
3. **Bespoke** — `/` (home), `/courses`, `/courses/:slug`, `/visitor-map`,
   `/dashboard`, `/login`, `/signup`, `/forgot-password`, `/admin/*`.

`/dashboard` is guarded by `customerAuthGuard` which redirects unauthed
visits to `/login?returnUrl=…`.

`/admin/*` is guarded by `adminAuthGuard`; `/admin/login` is guarded by
`adminAnonGuard` to redirect already-authed admins straight to the dashboard.

Anchor scrolling on the router is `'enabled'` with `scrollPositionRestoration:
'top'`; CSS `scroll-behavior: smooth` + `section[id] { scroll-margin-top: 96px }`
makes in-page anchors smooth-scroll under the sticky nav.

### 3.2 Auth interceptor

A single functional `HttpInterceptorFn` (`auth.interceptor.ts`) routes
tokens by URL shape:

```ts
function isCustomerRequest(url: string): boolean {
  if (url.includes('/api/customer-auth/me')) return true;
  if (url.includes('/api/enrollments') && !url.includes('/api/admin/')) return true;
  return false;
}
```

- Customer-shape requests get the token from `CustomerAuthService` and
  bounce to `/login` on 401.
- Everything else gets the admin token from `AuthService` and bounces to
  `/admin/login` on 401.

Login endpoints (`/auth/login`, `/customer-auth/login`) are exempt from the
401 redirect — they legitimately 401 on bad credentials and should show an
inline error instead.

Tokens are isolated by `localStorage` namespace:
- `rakan.token`, `rakan.email`, `rakan.role` — admin
- `rakan.customer.token`, `rakan.customer.profile` — customer

Both sessions can be active simultaneously.

### 3.3 Customer auth flow

```
CustomerAuthService
  ├─ register()         → POST /api/customer-auth/register     → stores token + profile
  ├─ login()            → POST /api/customer-auth/login        → stores token + profile
  ├─ verifyIdentity()   → POST /api/customer-auth/verify-identity → reset token (not stored)
  ├─ resetPassword()    → POST /api/customer-auth/reset-password
  ├─ refreshMe()        → GET  /api/customer-auth/me           → updates cached profile
  └─ logout()           → clears both localStorage keys + signals
```

`customer` and `token` are `signal<T | null>` so the header can reactively
swap the "Sign in" / "My dashboard" CTAs without manual subscriptions.

### 3.4 Rich text

`ngx-quill 27.x` with a custom toolbar config in `app.config.ts` providing
header/size selectors, bold/italic/underline/strike, colour/background, lists,
link, blockquote, clean. Quill's CSS (`quill.snow.css`) is included as a
global stylesheet in `angular.json`.

Quill's HTML output is rendered through a `SafeHtmlPipe` that calls
`DomSanitizer.bypassSecurityTrustHtml`. The pipe also **normalises
non-breaking spaces** — both `&nbsp;` entities and U+00A0 raw characters
are mapped back to regular spaces before render, neutralising the
Word-paste artefact that prevents browsers wrapping at word boundaries.

For inline rendering inside `<h1>` / `<h2>` titles, two `.rich-inline`
classes per element with explicit whitespace handling preserve a single space
between title parts.

### 3.5 Admin SPA

Same Angular app, served from `/admin/*`. Internal shell at
`admin-shell.component.ts` provides a fixed left sidenav + topbar.
Sidebar nav items: Dashboard, Categories, Courses, Course enquiries,
Enrolments, Our People, Pages (legacy), Site pages, Top strip, Contact form,
Help & Learn.

#### Block-based page editor (`/admin/content-pages/:id`)

A split-screen layout:
- **Left**: title input, slug input with `/p/` prefix, draft/published
  toggle, collapsible SEO panel, ordered block list. Each block renders a
  header (icon + label + index + move-up/down + duplicate + delete) and an
  inline form below. The form is selected by `<app-block-editor>` switching
  on `block.type` — eleven `@case` arms, one per kind.
- **Right** (sticky): `<app-live-preview>` rendering the same `BlockRenderer`
  the public site uses, with Desktop / Tablet (820px) / Mobile (420px)
  viewport toggles. Updates instantly as the admin edits — signals propagate
  through `blocks()` and Angular re-renders only the changed block by ID.

The "Show preview" toggle hides the right pane for narrower screens (auto-
collapses under 1100px).

Templates picker dialog (`template-picker-dialog.component.ts`): grid of 7
template cards (icon + title + description + chip preview of the blocks each
template will insert) + a required Title input. On confirmation the page is
created with the template's pre-populated blocks and the admin lands in the
editor.

The pages list (`/admin/content-pages`) supports clone-page (fetches full
content, regenerates every block ID, slugs as `<orig>-copy`, routes into the
editor in draft state).

### 3.6 Enrolment admin (`/admin/enrollments`)

Material table with status-filter chips (counts inline). Approve/Reject
opens a Material dialog (`EnrollmentDecisionDialogComponent`) that captures:
- **Coupon code** (only shown on approval) — surfaced to the customer
  verbatim in their dashboard, copy-to-clipboard ready.
- **Admin note** — visible to the customer alongside the status.

`PATCH /api/admin/enrollments/{id}` sets the decision atomically + stamps
`DecidedAtUtc`. Customer mailto/tel links via the row.

---

## 4. Local development

### Requirements
- Docker Desktop
- .NET 8 SDK (only for running the API outside Docker)
- Node 22 + npm (only for running the web outside Docker)

### Full stack (Docker)

```bash
docker compose up --build
```

| Surface | URL |
|---|---|
| Public + Admin web | http://localhost:8080 |
| API | http://localhost:5000 |
| Swagger | http://localhost:5000/swagger |
| Postgres | localhost:5432, user `rakan`, password `rakan_dev_password`, DB `rakan_training` |

Seeded admin: `admin@local.test` / `ChangeMe_Local_Only`.

If the local Postgres volume has a stale admin row, clear it and the seeder
will recreate it on next boot:

```bash
docker exec rakan-postgres psql -U rakan -d rakan_training -c 'DELETE FROM users;'
docker compose restart api
```

### API only

```bash
docker compose up postgres -d
cd api
dotnet run --project src/Rakan.Api
```

API serves at `http://localhost:5000`. Connection string and JWT options are
read from `appsettings.Development.json` / environment variables.

### Web only

```bash
cd web
npm ci
npm start          # ng serve --host 0.0.0.0
```

Angular dev server at `http://localhost:4200`. Expects API at
`http://localhost:5000/api` (see `src/environments/environment.ts`).

### Tests

```bash
cd api
dotnet test                                 # xUnit
```

```bash
cd web
npm ci
npm test                                    # Admin save, loading and navigation regression tests
```

---

## 5. Environment variables

### API (`api/`)

| Variable | Purpose |
|---|---|
| `ConnectionStrings__DefaultConnection` | Postgres connection string (Npgsql) |
| `Jwt__Issuer` | JWT issuer (e.g. `rakan-api`) |
| `Jwt__Audience` | JWT audience (e.g. `rakan-web`) |
| `Jwt__Secret` | HS256 signing secret (≥32 chars; API refuses to start below) |
| `Jwt__ExpiryMinutes` | Session token lifetime |
| `Cors__Origins__0`, `Cors__Origins__1`, … | Allowed CORS origins for `AddCors("WebApp")` |
| `Seed__AdminEmail` | First admin to seed if `users` is empty |
| `Seed__AdminPassword` | Plaintext password (BCrypt-hashed on seed) |
| `ASPNETCORE_ENVIRONMENT` | `Development` enables Swagger UI; otherwise `Production` |
| `ASPNETCORE_URLS` | Bind URL (set by Dockerfile entrypoint to `http://+:${PORT:-8080}`) |
| `PORT` | Railway-provided runtime port (the Dockerfile reads it) |

### Web (`web/`)

| Variable | Purpose |
|---|---|
| `PORT` | Port Nginx listens on (Railway-provided) |
| `WEB_API_PROXY_URL` | Internal API base URL the Nginx config proxies `/api/*` to |

---

### Sitemaps

The footer links to `/sitemap`, a browsable directory of public site pages and
courses. `/sitemap.xml` is generated from the same data; `/robots.txt` advertises
it. Published CMS pages and courses update automatically without rebuilding.
Draft pages, admin routes and customer account routes are excluded. Sitemap
requests are read-only and do not modify the database.

The API setting `Site__BaseUrl` optionally overrides the canonical origin used
in XML and robots responses (default: `https://ukinnovationacademy.co.uk`). Use
an HTTP(S) origin only, with no path, credentials, query or fragment.

## 6. Deployment (Railway)

### 6.1 Topology

Three Railway services in a single Railway project, sharing one private
network:

| Service | Source | Build | Runtime | Port |
|---|---|---|---|---|
| `postgres` | Railway managed PG plugin (image `postgres:16`) | — | — | `5432` (internal only) |
| `api` | `bontester03/rktrainingwebapp` branch `main`, root `/api` | Multi-stage `api/Dockerfile` (`mcr.microsoft.com/dotnet/sdk:8.0` → `aspnet:8.0`) | `dotnet Rakan.Api.dll` | `${PORT}` (Railway-injected), bound as `http://+:${PORT}` |
| `web` | Same repo, root `/web` | Multi-stage `web/Dockerfile` (Node 22 → `nginx:alpine`) | Nginx serving the Angular build + reverse-proxying `/api/*` | `${PORT}` (Railway-injected) |

The web container's Nginx template substitutes `WEB_API_PROXY_URL` at boot,
so `/api/*` requests from the browser go to the public Nginx and are
forwarded over Railway's internal network to the API container — the
browser never talks to the API service directly.

### 6.2 How a deploy is triggered

Both `api` and `web` are configured with **Railway's GitHub source
integration** (set originally via the `serviceConnect` GraphQL mutation —
service ID → repo `bontester03/rktrainingwebapp` → branch `main`). That
means every push to `main` automatically triggers a build for both services.

```
┌─ developer push ─────────────────────────────────────────────────────────┐
│                                                                          │
│  git commit -m "..."                                                     │
│  git push origin main                                                    │
│                                                                          │
└──┬───────────────────────────────────────────────────────────────────────┘
   │
   ▼
┌──────────────────────────────────────────────────────────────────────────┐
│  GitHub                                                                  │
│  - receives push to refs/heads/main                                      │
│  - fires the Railway-installed webhook                                   │
└──┬───────────────────────────────────────────────────────────────────────┘
   │
   ▼
┌──────────────────────────────────────────────────────────────────────────┐
│  Railway control plane                                                   │
│  - matches webhook against every service watching this repo + branch     │
│  - for each match (api, web): enqueues a build job                       │
└──┬───────────────────────────────────────────────────────────────────────┘
   │
   ▼  (independent, parallel builds — order is non-deterministic)
   │
   ├──► api build              ├──► web build
   │   - clone repo at SHA     │   - clone repo at SHA
   │   - cd /api               │   - cd /web
   │   - docker build .        │   - docker build .
   │   - push image to         │   - push image to
   │     Railway's registry    │     Railway's registry
   │   - run new container     │   - run new container
   │   - health-check          │   - health-check
   │   - swap traffic when     │   - swap traffic when
   │     healthy; previous     │     healthy; previous
   │     container drained     │     container drained
   │
   ▼
┌──────────────────────────────────────────────────────────────────────────┐
│  On boot, the API:                                                       │
│   1. Reads env vars (ConnectionStrings__DefaultConnection, Jwt__*,       │
│      Cors__*, Seed__*, ASPNETCORE_URLS resolved from ${PORT})            │
│   2. Asserts Jwt:Secret ≥ 32 chars — refuses to start otherwise          │
│   3. Configures JWT bearer + CORS allowlist + Swagger (Dev only)         │
│   4. Calls DatabaseSeeder.SeedAsync (inside try/catch in Program.cs):    │
│        - dbContext.Database.MigrateAsync() (no-op without migrations)    │
│        - EnsureRequiredTablesAsync: idempotent raw SQL                   │
│          (CREATE TABLE IF NOT EXISTS / ADD COLUMN IF NOT EXISTS)         │
│        - Guarded inserts: each Categories/Tickers/Courses/Users seed     │
│          only runs when target table is empty                            │
│        - SeedStandardContentPagesAsync: per-slug existence check —       │
│          never overwrites admin edits to /about, /services, …            │
│   5. app.Run() — listens on http://+:${PORT}                             │
└──────────────────────────────────────────────────────────────────────────┘
```

End-to-end takes ~3–6 minutes depending on Docker layer cache hits. The
old containers keep serving traffic the whole time; cutover is atomic.

### 6.3 Per-service watch paths (recommended)

By default, **every** push to `main` triggers **both** services to rebuild,
even when the commit only touches one of them. That's wasted build time
and — more importantly — doubles the surface area on which an unrelated
startup glitch can take a service down (e.g. the API container failing to
start during a frontend-only PR).

The fix is one setting per service. In Railway dashboard →
**Service → Settings → Source → Watch Paths**:

| Service | Watch paths |
|---|---|
| `api` | `api/**` |
| `web` | `web/**` |

After this is set:
- A commit touching only `web/...` rebuilds **web only**. The api
  container keeps running its current image, untouched.
- A commit touching only `api/...` rebuilds **api only**. Web keeps
  serving cached static assets.
- A commit touching both (rare — schema + frontend at once) rebuilds
  both, as today.
- A docs-only commit (`README.md`, `.github/...`) rebuilds neither.

This is the single biggest reliability win available, since most pushes
are scoped to one service.

### 6.4 Build mechanics

- **Dockerfile-based.** Railway detects each service's root directory
  (`/api` and `/web`), looks for a `Dockerfile`, and runs `docker build`
  against it. There is no Nixpacks autodetect involved.
- **Image registry.** Railway hosts the built image internally; you don't
  manage it. Each successful build produces a new immutable image tagged
  with the build ID.
- **Layer cache.** Railway caches Docker layers per service. Restoring NuGet
  packages or `npm ci` only re-runs when the lockfiles change.
- **Build args.** Neither Dockerfile takes build-args today; everything is
  configured at runtime via env vars.
- **Rollouts.** Railway uses a build-then-swap deploy. The new container is
  started, given a healthcheck grace period, then traffic is moved from the
  old container in one step. Failed builds or unhealthy containers leave
  the previous version serving — failed deploys do not take the site down.

### 6.5 Triggers — every way to deploy

| Trigger | How it fires |
|---|---|
| **Git push to `main`** | The default path. `git push origin main` → GitHub webhook → Railway builds both services. |
| **Empty commit** | `git commit --allow-empty -m "redeploy"` then push. Useful for nudging Railway when a build appears stuck without any code change. |
| **Manual redeploy** | Railway dashboard → service → Deployments → "Redeploy" on a previous build. Skips build, just re-runs the last successful image. |
| **Env var change** | Editing variables on a service in the Railway dashboard triggers an automatic restart of that service (no rebuild). Used for rotating `Jwt:Secret`, swapping `Cors:Origins`, etc. |
| **Service restart** | Dashboard → service → "Restart". Restarts the running container without rebuild. Use to force the seeder to run again. |

### 6.6 Rollback

Railway dashboard → service → Deployments → find the previous green
deploy → "Redeploy". The previous image is republished and traffic
swapped back. Because our schema changes are forward-only and idempotent
(`CREATE TABLE IF NOT EXISTS` etc.), rolling the app back does not
require rolling the DB back — the older binary continues to run cleanly
against any forward-compatible schema. Schema rollback would need to be
done manually via `psql` if a column or table truly had to be removed,
but no such migration exists in this codebase today.

### 6.7 Deploy invariants

- **Schema is forward-only and idempotent.** `CREATE TABLE IF NOT EXISTS`,
  `ADD COLUMN IF NOT EXISTS`, `ALTER COLUMN ... TYPE text`. Re-running the
  seeder a hundred times produces the same end state.
- **Seed inserts are guarded.** `if (!await ctx.X.AnyAsync(...)) ctx.X.AddRange(...)`
  for `categories`, `ticker_items`, `courses`, `users`. The `content_pages`
  standard-page seeder checks `AnyAsync(p => p.Slug == seed.Slug)` per slug,
  so an admin's edits to `/about` or any seeded page are never overwritten
  on next deploy.
- **Seeder failure is non-fatal.** `Program.cs` wraps the seeder call in
  `try/catch`, logs the exception, and lets the API start anyway. A bad
  seeder cannot crash-loop the container.
- **Database connection is read at startup, not build time.** Build does
  not need network access to Postgres. Image is portable.

### 6.8 First-time service wiring (only needed when adding a new Railway
project)

If the project is rebuilt from scratch, the API + web services need to be
GitHub-connected. The original setup used Railway's `serviceConnect`
GraphQL mutation:

```graphql
mutation {
  serviceConnect(id: "<service-id>", input: {
    repo: "bontester03/rktrainingwebapp",
    branch: "main"
  }) { id }
}
```

Plus `serviceInstanceUpdate` to set the root directory:

```graphql
mutation {
  serviceInstanceUpdate(serviceId: "<api-service-id>", environmentId: "<env-id>", input: {
    source: { repo: "bontester03/rktrainingwebapp" },
    rootDirectory: "/api"
  }) { id }
}
```

After the connection is established, the GitHub push trigger is automatic
and no further configuration is required.

---

## 7. Security model

- HTTPS terminated at Railway's edge; the Nginx container forwards
  internally over HTTP.
- BCrypt password hashing (BCrypt.Net-Next 4.x).
- JWT HS256 with a startup-validated secret (≥32 chars).
- Role-scoped `[Authorize(Roles = …)]` on every admin and customer endpoint.
- Reset-password flow uses a JWT with `role: PasswordReset` and a 10-minute
  expiry that's only valid for the reset endpoint itself.
- CORS allowlist read from `Cors:Origins`. No wildcard origins.
- The Angular auth interceptor namespaces tokens by URL prefix so a
  customer session cannot accidentally attach the admin token (or vice versa).

---

## 8. Notable design choices

- **Block JSON as opaque text on the server** — adding a new block type is
  a pure frontend change. Migrations of pre-existing pages from the legacy
  field-form CMS are done via seed entries (idempotent) rather than data
  migration jobs.
- **No code-first EF migrations** — raw idempotent SQL in
  `EnsureRequiredTablesAsync` is the source of truth. This sidesteps a class
  of "migration-history-out-of-sync" issues on managed Postgres.
- **Customer + Admin auth share the same JWT bearer scheme** but are
  separated by `role` claim + URL-prefix interceptor routing. No second
  auth scheme to register, no separate signing key.
- **Two CMSes during transition** — the legacy field-form admin
  (`/admin/pages`) coexists with the new block-based admin
  (`/admin/content-pages`). Routes were repointed only for the 7 pages
  whose content the operator was comfortable resetting to defaults at
  cut-over; everything else still resolves via the legacy CMS until it's
  explicitly migrated.
- **Images as data URLs** — keeps the deploy stateless (no S3 bucket, no
  Railway volume, no broken-link risk). Client-side `<canvas>` resize +
  JPEG encoding bounds the row size before the byte ever hits the wire.
- **DateOnly in EF** — `Customer.DateOfBirth` is a `DateOnly` mapped to
  PG `date` via Npgsql.EntityFrameworkCore.PostgreSQL 8.0+.

---

## 9. Operational runbook

- **Pages render but data calls all time out** (`/courses` shows an empty
  grid, `/dashboard` says "Loading…", `/admin/content-pages` table is
  blank). Symptom is `/api/*` requests timing out with HTTP 000 while the
  Angular shell still serves HTTP 200. Cause is the API container failing
  to come up cleanly after a Railway deploy — most often after an unrelated
  frontend-only PR that nonetheless triggers the api service rebuild
  (see § 6.3 for the watch-paths fix that eliminates this entire class).
  **Fix**: push an empty commit to nudge Railway into another deploy
  attempt:
    ```bash
    git commit --allow-empty -m "Force Railway redeploy"
    git push origin main
    ```
  API typically recovers within 2–4 minutes. No data is at risk; the seeder
  is idempotent and guarded.
- **API is up but `/api/*` 502** — distinct from the above. Nginx can reach
  the host, the API container is running, but the request inside the
  container is being rejected. Almost always means the API crashed at boot
  after listening briefly, or the Dockerfile entrypoint changed and the API
  is binding the wrong port. The seeder is wrapped in try/catch so this is
  rarely a seed failure; check Railway API logs for a stack trace.
- **Admin login returns 401 with the correct password** — the `users` row in
  Postgres has a stale BCrypt hash from a previous seed. Wipe and reseed:
  `DELETE FROM users;` → restart API.
- **Customer says coupon doesn't appear** — confirm the admin's PATCH set
  `couponCode` (not just status). The dialog binds an empty string back to
  `null` server-side so visually empty = no coupon.
- **Customers can't sign in after registering** and the email looks lowercase
  in the DB — registration lower-cases the email; login also lower-cases.
  Mismatch is impossible unless an external write inserted a row with a
  mixed-case email directly.
- **A PR that only touched `web/...` rebuilt the API anyway** — Watch Paths
  aren't configured. See § 6.3 — set `api/**` and `web/**` per service.

---

## REST endpoints — full index

(Last sync 2026-06-04. See § 2.3 for role requirements.)

| Verb | Path | Auth |
|---|---|---|
| `POST` | `/api/auth/login` | — |
| `POST` | `/api/customer-auth/register` | — |
| `POST` | `/api/customer-auth/login` | — |
| `POST` | `/api/customer-auth/verify-identity` | — |
| `POST` | `/api/customer-auth/reset-password` | (reset token) |
| `GET`  | `/api/customer-auth/me` | Customer |
| `GET`  | `/api/courses` | — |
| `GET`  | `/api/courses/{id:guid}` | — |
| `GET`  | `/api/courses/by-slug/{slug}` | — |
| `POST` | `/api/courses` | Admin |
| `PUT`  | `/api/courses/{id:guid}` | Admin |
| `DELETE` | `/api/courses/{id:guid}` | Admin |
| `POST` | `/api/courses/{slug}/enquiries` | — |
| `GET`  | `/api/course-enquiries` | Admin |
| `DELETE` | `/api/course-enquiries/{id:guid}` | Admin |
| `POST` | `/api/enrollments` | Customer |
| `GET`  | `/api/enrollments/me` | Customer |
| `GET`  | `/api/admin/enrollments` | Admin |
| `PATCH` | `/api/admin/enrollments/{id:guid}` | Admin |
| `DELETE` | `/api/admin/enrollments/{id:guid}` | Admin |
| `GET`  | `/api/categories` | — |
| `POST/PUT/DELETE` | `/api/categories/...` | Admin |
| `GET`  | `/api/ticker` | — |
| `POST/PUT/DELETE` | `/api/ticker/...` | Admin |
| `GET`  | `/api/people` | — |
| `POST/PUT/DELETE` | `/api/people/...` | Admin |
| `GET`  | `/api/content-pages` | Admin |
| `GET`  | `/api/content-pages/{id:guid}` | Admin |
| `GET`  | `/api/content-pages/by-slug/{slug}` | — (published only) |
| `POST/PUT/DELETE` | `/api/content-pages/...` | Admin |
| `GET`  | `/api/pages/{key}` | — |
| `PUT`  | `/api/pages/{key}` | Admin |
| `POST` | `/api/contact` | — |
| `GET`  | `/api/contact/submissions` | Admin |
