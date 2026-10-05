# Korosho — Tanzania Cashew Exporters Association platform

Monorepo with a React frontend and a Django REST backend. They are separate projects with separate dependencies; run commands from inside `frontend/` or `backend/`, never from the repo root.

## Layout

- `frontend/` — React 19 + Vite 8 + Tailwind CSS v4 + TypeScript (npm)
- `backend/` — Django 4.2 + Django REST Framework + Celery, PostgreSQL + Redis (Docker)
- `docs/` — planning and architecture notes (may be out of date; trust the code)

## Frontend (`frontend/`)

```
cd frontend
npm install
npm run dev        # http://localhost:5173
npm run typecheck  # tsc --noEmit (strict, no unused locals/params)
npm run build      # typecheck + vite build -> dist/
npm test           # vitest
npm run lint       # eslint (typescript-eslint, react-hooks, react-refresh)
npm run check      # typecheck + lint + tests — run before committing
```

**The design is client-approved.** Refactors must not change what renders. Before/after a refactor, compare the rendered HTML of affected pages (e.g. `renderToStaticMarkup`) to prove it is identical.

- `src/main.tsx` wraps `src/App.tsx` in React Router's `BrowserRouter`; `index.html` is the HTML shell (title and meta tags live there).
- Routing (React Router 7, imported from `react-router`): `src/navigation.ts` maps each `Page` key to a URL in `PAGE_PATHS` (e.g. `app-status` → `/application-status`, `admin-dashboard` → `/admin`). `App.tsx` declares the `<Routes>`; unknown paths redirect to `/`. To add a page: extend the `Page` union in `src/types.ts`, add its path to `PAGE_PATHS`, and add it to `PUBLIC_PAGES` (or a guarded `<Route>`) in `App.tsx`.
- Components navigate with `useNav()` (`navigate('about')` — takes a `Page` key, not a URL, and scrolls to top) and get the current page with `useCurrentPage()`, both from `src/navigation.ts`. Shared registration/certificate state comes from `useAppCtx()` in `src/appState.ts`. Don't import from `App.tsx` (avoids circular imports).
- `/dashboard` and `/admin` render without Navbar/Footer. Both dashboards are lazy-loaded (`React.lazy` in `App.tsx`) so public visitors don't download them; tests that open a dashboard through `App` must `await screen.findBy…`.
- Context hooks live apart from their providers (for fast refresh): `useAppCtx` in `src/appState.ts` (provider `AppProvider` in `src/AppContext.tsx`), `useAuth` in `src/auth/useAuth.ts` (provider in `src/auth/AuthContext.tsx`).
- **Auth:** `src/auth/AuthContext.tsx` (`AuthProvider`, `useAuth()` → `{ user, login, logout }`) holds the signed-in `AuthUser` (`role: 'MEMBER' | 'ADMIN'`). The session (`{ user, accessToken, refreshToken }`) is stored under the single `localStorage` key `tcta.session` via `src/auth/session.ts`, which validates it on load. `src/auth/RequireRole.tsx` guards `/dashboard` (MEMBER) and `/admin` (ADMIN): signed out → shows `Login` in place; wrong role → redirects to that role's dashboard. `src/api/auth.ts` does the login call — `POST {VITE_API_URL}/api/auth/login/` with `{ email, password }`, expecting a `Session` — or, in mock mode, `src/mocks/auth.ts` (demo admin `admin@tcta.or.tz` / `admin123`, any other credentials → member). Token refresh/expiry is not handled yet.
- **Environment** (`frontend/.env.example`): `VITE_API_URL` (backend origin), `VITE_LIVE_FEATURES` (comma-separated features that call the backend while the rest keep sample data — `auth`, `applications`, or any `RESOURCES` key such as `myProfile`, `myClaims`), and `VITE_USE_MOCKS=false` (everything live). Code asks `isLive(feature)` from `src/config.ts`; resources use their own key, `createClaim` follows `myClaims`. Turn features on one by one as their endpoints land (live in the backend so far: `auth`, `myProfile`, `traders`, `myClaims`, `claims`, `applications` — which also covers payment details, receipts and activation — `myPayments`, `myDocuments`, `unions`, `upcomingAuctions`, `ongoingAuctions`, `completedAuctions`, `unionSales`, `auctionTimetables`, `adminOverview`, `publicStats`). `vite.config.ts` stubs `src/mocks/auth.ts` (demo credentials and the login page's demo hint, `DEMO_LOGIN_HINT`) as soon as `auth` is live, and every mock module when `VITE_USE_MOCKS=false`, so they never ship with a backend; CI checks both builds. Import mock data only through `RESOURCES` or `isLive`-guarded functions, never directly in components.
- **Running against the local backend:** start Django (see Backend), create an admin (`createsuperuser`) and members (Django admin → Members → Add), then put `VITE_API_URL=http://localhost:8000` and `VITE_LIVE_FEATURES=auth,myProfile,traders,myClaims,claims,applications,myPayments,myDocuments,unions,upcomingAuctions,ongoingAuctions,completedAuctions,unionSales,auctionTimetables,adminOverview,publicStats` in `frontend/.env.local` and run `npm run dev`.
- Production hosting must serve `index.html` for every path (SPA fallback), otherwise deep links like `/about` 404 on refresh. Vite's dev and preview servers already do this.
- `src/pages/` — one file per page.
- **Data contract:** `src/api/types.ts` defines the shapes the frontend expects from the API (camelCase fields, raw values: numbers, `YYYY-MM-DD` dates, UPPER_SNAKE enum codes). Never put display strings like `'8,500 TZS/kg'` or `'15 Sep 2026'` in data — format at render time with `src/lib/format.ts` (date/number/currency formatters and enum → label maps such as `CLAIM_STATUS_LABELS`). Dates are parsed by hand so they don't shift with the viewer's timezone.
- **API layer** (`src/api/`):
  - `client.ts` — `apiRequest(path, { method, body, auth, signal })` and `apiList(path)`. Prefixes `{VITE_API_URL}/api`, sends JSON, converts keys camelCase → snake_case on the way out and back on the way in (`case.ts`), attaches `Authorization: Bearer <accessToken>`, and on a 401 calls `POST /api/auth/refresh/` once (`{ refresh_token }` → `{ access_token, refresh_token? }`, shared between concurrent requests) and retries; if the refresh fails the session is cleared and the user is signed out. Errors are thrown as `ApiError` (`status`, user-facing `message` from DRF's `detail` or first field error, `fieldErrors`). `apiList` accepts a plain array or a DRF paginated `{ results }`.
  - `resources.ts` — `RESOURCES`: every endpoint the UI reads, each with its path, its mock data and whether it's a list (`list(...)`) or a single record (`item(...)`). `useResource(resource)` (`useResource.ts`) loads one (mock mode: data on first render, no loading state; backend mode: loading → data or error, with `reload`). In components, wrap with `<Loaded resource={RESOURCES.x}>{items => <XView items={items} />}</Loaded>`, or `<ResourceStatus state={...}>` when the parent already holds the state (`src/components/Loaded.tsx`); both render a loading line or an error with "Try again". Dashboard sections follow this pattern: a presentational `*View({ items })` plus a default export that loads the data. The member dashboard loads `myProfile` once and passes it to the header (initials), Account section and certificate modal.
  - Writes are functions per domain that switch on `isLive`: `createClaim` (`POST /api/claims/`, follows `myClaims`) `replyToClaim`, `markClaimsSeen` (follow `myClaims`), `addClaimEvent` (follows `claims`) and `openClaimAttachment` (downloads with `apiBlob` and opens a new tab) in `claims.ts`, `submitApplication` in `applications.ts` (multipart `POST /api/traders/applications/`; the client sends `FormData` bodies as-is), and login/logout in `auth.ts`.
  - To add an endpoint: add the type to `types.ts`, mock rows to `src/mocks/`, an entry to `RESOURCES`, and render it with `Loaded`.
- Not yet typed (still literal JSX/arrays): the Statistics sections (need the backend's metric definitions), and the public pages' content (news, events, team, etc. — defined as arrays at the top of each page file; needs a decision on whether it's managed in the backend).
- Registration (`pages/Registration.tsx`) keeps the selected `File` objects in `regData.files` (names in `regData.docs` for display), accepts PDF/JPEG/PNG up to 10MB, and submits via `submitApplication`. The "simulate upload" controls and prototype notice show only in mock mode.
- Dashboards are split by section. `pages/Dashboard.tsx` (member) and `pages/AdminDashboard.tsx` hold only the selected-section state and layout; the pieces live in `pages/member-dashboard/` and `pages/admin-dashboard/`: `sections/*Section.tsx` (one per sidebar entry), header, sidebar, mobile menu/selector, modals, `navItems.tsx` (sidebar entries) and `types.ts` (the `Section` / `AdminSection` unions). To add a dashboard section: add the key to the union, an entry to `navItems.tsx`, a `sections/` component, and a `{section === '...' && <X />}` line in the parent. Sections are presentational; state shared between sections (e.g. member claims) stays in the parent and is passed as props.
- `src/components/` — `Navbar`, `Footer` (site layout) and `Reveal` (scroll-in animation). `src/hooks/useGlobalReveal.ts` animates `.reveal-section` / `.reveal-card` elements.
- `src/types.ts` — shared types (`Page`, `AppStage`, `RegFormData`, `Director`).
- `public/` — static files served from `/` (images are referenced as `/cahsnuts_image1.webp`, etc.).
- `@` is aliased to `src/` in both `vite.config.ts` and `vitest.config.ts`.

Styling: Tailwind utility classes plus many inline `style={{}}` objects with hard-coded brand colours (e.g. `#1B3D2B` green, `#E0D8CE` border). Global CSS goes in `src/index.css` (keep `@import 'tailwindcss';` first). There is no Tailwind or PostCSS config file.

Tests: `src/pages/pages.test.tsx` renders every page (inside a `MemoryRouter`); `src/App.test.tsx` covers routing and auth (deep links, unknown-path redirect, navbar navigation, member/admin login, role guards, session restore, sign-out); `src/lib/format.test.ts` covers the formatters; `src/api/client.test.ts` covers the API client (case conversion, auth header, token refresh incl. concurrent and failed refresh, error mapping, pagination) with a stubbed `fetch`; `src/api/backend-mode.test.tsx` runs components with `vi.mock('../config', …)` set to `USE_MOCKS: false` to test loading/error states and backend login. Wrap components in `Providers` from `src/tests/providers.tsx` (router + auth) and use `signInAs(role)` to start signed in; `src/pages/dashboards.test.tsx` covers dashboard section switching, the claim flow and the document preview. `vitest.config.ts` blanks the `VITE_*` variables so tests always run in mock mode regardless of `.env.local`. Setup (`src/tests/setup.ts`) mocks `matchMedia`, `IntersectionObserver` and `scrollTo`, and clears `localStorage` after each test. The suite must stay green.

### Known frontend issues (not yet fixed)

- **Backend mode is untested against a real server.** Login, token refresh, logout and every `RESOURCES` path are covered by tests with a mocked `fetch` only; the endpoints don't exist in Django yet. Tokens live in `localStorage` (readable by any script on the page) — consider httpOnly cookies when designing backend auth.
- Dashboard sections are not yet in the URL (refresh returns to the default section).
- Below `lg` (1024px) the member dashboard shows `MobileSectionSelector` (chips for every section, sub-sections expanded) above the content, and the admin dashboard uses the slide-in `AdminMobileMenu` (Auctions expands `AuctionSubmenu`, shared with the desktop sidebar). The mobile layouts were not part of the approved design — check them on a phone.

## Backend (`backend/`)

```
cd backend
docker compose up                 # postgres :5432, redis :6379, django :8000 (runs migrate), celery

# or without Docker (Python 3.11):
py -3.11 -m venv .venv && .venv\Scripts\pip install -r requirements-dev.txt
cp .env.example .env              # set DB_ENGINE=django.db.backends.sqlite3 for a quick run without Postgres
.venv\Scripts\python manage.py migrate
.venv\Scripts\python manage.py createsuperuser   # email + password; becomes role ADMIN
.venv\Scripts\python manage.py runserver

.venv\Scripts\python -m pytest    # tests (config.settings.test: in-memory SQLite)
.venv\Scripts\ruff check . ; .venv\Scripts\ruff format .
```

- Django 5.2 LTS + DRF + SimpleJWT. Runtime deps in `requirements.txt`, dev/test tools in `requirements-dev.txt` (pytest, factory-boy, ruff, debug toolbar, django-extensions).
- Settings: `config/settings/base.py` (everything read from env/.env via python-decouple), `development.py` (DEBUG, browsable API, debug toolbar if installed), `test.py` (SQLite in memory, fast hashing, locmem email), `production.py` (requires `SECRET_KEY`, `ALLOWED_HOSTS`, `CORS_ALLOWED_ORIGINS`, `EMAIL_*`; HTTPS/HSTS, WhiteNoise, Redis cache). `manage.py`/Celery default to development, `wsgi.py` to production.
- Apps in `apps/`, each registered as `apps.<name>`. `apps.accounts` holds the custom `User` (`accounts.User`, `AUTH_USER_MODEL`): email is the login (no username), `role` is `ADMIN` or `MEMBER`, `display_name` is the trader's business name for members. Permissions `IsMember` / `IsAdminRole` in `apps/accounts/permissions.py`.
- **Access:** only `ACTIVE` members can use the system. `PENDING`, `SUSPENDED`, `INACTIVE` and `BLOCKED` members (`Trader.ACCESS_REFUSED`, which also holds the message each is shown) cannot log in (403 with the reason, only after a correct password), cannot refresh, and `IsMember` refuses them immediately (`User.access_blocked_reason`). `BLOCKED` means expelled: the dashboard requires a `block_reason` (kept in the member history) and refuses to change a blocked status afterwards; only Django admin can reverse it (also logged). Applications (`Application`, `ApplicationDocument`, `ApplicationDirector`, `ApplicationEvent` in `apps/traders`, views in `application_views.py`, rules in `applications.py`) are flagged when they match a blocked member, an existing member, another account's email or another open application (by email, BRELA or TIN); the first three block approval, as do unchecked required documents. Approval sets `APPROVED` (awaiting payment). **Payment** has no gateway: the Payment page shows the fees and TCTA's bank / mobile money details (`apps.payments.PaymentSettings`, one row, edited in Admin › Settings › Payment Details), the applicant pays and uploads a receipt (`Receipt`; no login — email + application number), an admin confirms or rejects each receipt in the application modal (a reused transaction reference is flagged), and once confirmed receipts cover registration + annual fee, **Activate Membership** (`applications.activate`) creates the member (login = application email, temporary password shown once, `must_change_password`), records two `Payment` rows for the member's Payments page, and links the application so its documents appear under Member › Documents. Renewals can later reuse `Receipt` for members. An expired `valid_until` only shows warnings (admin list "Expired", member dashboard banner) until payments handle renewals. Users with `must_change_password` (members created in Django admin or after a reset) see the frontend's "Choose your password" screen (`src/auth/ChoosePassword.tsx`) before the dashboard; members can also change it on the Account page.
- **Cooperative unions** (`apps.unions.Union`): short name, full name, region, location (districts), contacts and `website` (members see them in View Details with the description), `member_count` (member AMCOS, blank until an admin adds it) and `is_active` (inactive unions are hidden from members). Migration `0003_seed_unions` adds the 10 unions the client shared. Auctions and Quantity Sold will link to this list.
- **Auctions** (`apps.auctions.Auction`): the bidding happens on TMX's Online Trading System, so TCTA records each union's auction from union/TMX notices — union, date, venue, tonnes on offer, the union's auction `number` and their own `reference` (shown as the Auction ID, else "TANECU #3"; no TCTA numbering), an optional catalogue (private storage) — and afterwards the results: `SOLD` (tonnes sold + highest/lowest/average TZS/kg, all required, lowest ≤ average ≤ highest), `UNSOLD` (union refused the prices) or `CANCELLED`. Scheduled + future → Upcoming; scheduled + today or past → Ongoing ("results pending"); results → Auction History; sold → Quantity Sold (calculated). No live bids are shown. Seasons run July–June (`2025/26`). Results can't be entered before the date, and an auction with results can't be deleted. Admins work in the dashboard: **+ Add Auction** and **Edit** open `AuctionModal` (schedule, catalogue, results, delete), and ongoing cards have **Enter Results**; the lists are shared with the member dashboard (`src/components/AuctionViews.tsx`). **Timetables:** admins upload a timetable as Excel/CSV (`apps/auctions/imports.py`: template with the union names, flexible English/Swahili headings, union matched by short or full name with a "did you mean" hint, DD/MM/YYYY or Excel dates; a preview lists each row's problems and nothing is saved until confirmed; rows already scheduled for that union and date are skipped), and attach the original timetable documents (`AuctionTimetable`, PDF/image) shown to members above Upcoming Auctions. **Deferred until the client sends real samples:** reading timetable PDFs (typed PDFs only, best effort with the same preview; scanned PDFs and photos would need OCR, which is unreliable for dates and numbers), filling tonnes on offer from the sales catalogue PDF, reading TMX result PDFs into results, and automatic import from TMX's Trade Sessions Schedule page (empty — "under development" — as of Oct 2026).
- **Accounts for now:** admins via `createsuperuser`; members via Django admin → **Members → Add**, one form that creates the login account (role MEMBER) and the trader profile with a **temporary password** the admin gives the member. The member's single email — the contact email from their registration — is their login (`Trader.email` reads `user.email`; there is no separate business email). Changing it on the member's admin page changes the login. Member IDs are generated as `TCTA-MEM-<year>-<00001>`. Saving a member as ACTIVE sets `approval_date` (today) and `valid_until` (31 December of that year) if empty; admins extend `valid_until` on the member page until payments handle renewals. The API's `season` is the year of `valid_until`. The email invitation / set-password / forgot-password flow is agreed but deferred until the client picks an email provider.
- API defaults: JWT bearer auth, `IsAuthenticated` unless a view says otherwise, page-number pagination (`{count, results}`), JSON only (browsable API in development). Routed so far: `api/auth/`, `api/traders/`, `api/claims/`, `api/payments/`, `api/unions/`, `api/auctions/` and `api/statistics/union-sales/`; add each app's `urls.py` to `config/urls.py` as it gets endpoints.
- Auth endpoints (`apps/accounts/views.py`) ignore the `Authorization` header so an expired access token never blocks login/refresh/logout. Refresh tokens rotate and the old one is blacklisted; logout blacklists the given token. Login is rate-limited (`LOGIN_THROTTLE_RATE`, default 10/min per IP).
- Migrations exist for every app. Until the first production deploy they may be regenerated when Phase 2–4 models change (no real data yet).
- Tests live in `apps/<app>/tests/` (pytest + pytest-django, factories in `tests/factories.py`); `conftest.py` provides `api_client` and clears the cache (rate limits) per test.
- CI (`.github/workflows/ci.yml`): frontend `npm run check` + both builds (and checks no mock data ships); backend ruff, pytest, migrations against Postgres, and `check --deploy` on production settings.

### Endpoints the frontend calls

All under `/api`, JSON in snake_case, JWT bearer auth. Response shapes are the types in `frontend/src/api/types.ts`.

| Method & path | Returns | Used by |
|---|---|---|
| `POST /auth/login/` `{email, password}` | `Session` (`user`, `access_token`, `refresh_token`) | Login |
| `POST /auth/refresh/` `{refresh_token}` | `{access_token, refresh_token?}` | API client |
| `POST /auth/logout/` `{refresh_token}` | 204 | Sign out (best effort) |
| `POST /traders/applications/` (multipart: `company_name`, `brela_number`, `tin_number`, `location`, `contact_phone`, `contact_email` (required, becomes the login), `directors` as JSON, files `doc_cert`, `doc_tin`, `doc_license`, `doc_dir_id` (required), `doc_other`, `director_photo_<n>`) | `ApplicationStatusInfo` (201) | Registration (no login, rate-limited) |
| `POST /traders/applications/status/` `{email, application_id | tin_number}` (TIN for a forgotten number; newest match wins) | `ApplicationStatusInfo` | Application Status lookup (no login) |
| `GET /traders/applications/` · `GET /traders/applications/<id>/` · `POST …/<id>/documents/<doc_id>/check/` `{checked}` · `POST …/<id>/approve/` · `POST …/<id>/reject/` `{reason}` · `GET /traders/applications/documents/<id>/`, `/photos/<director_id>/` | `ApplicationSummary[]` · `ApplicationDetail` · file | Admin › Document Verification |
| `GET /traders/me/` | `MemberProfile` | Member dashboard header, Account, certificates |
| `GET /traders/` | `Trader[]` | Admin › Registered Traders |
| `GET`/`PATCH /traders/<member_id>/` · `POST /traders/<member_id>/reset-password/` · `GET /traders/export/` | `MemberDetail` · `{temporary_password}` · CSV | Admin › Registered Traders › View / + Export List |
| `POST /auth/change-password/` `{current_password, new_password}` | `{user}` | Member › Account, first-login password prompt |
| `GET /auctions/upcoming/`, `/auctions/ongoing/`, `/auctions/completed/` · `GET /auctions/<id>/catalogue/` | `Auction[]` · file | Both dashboards › Auctions |
| `GET`/`POST /auctions/` · `GET`/`PATCH`/`DELETE /auctions/<id>/` (admins; multipart to attach a `catalogue`) | `Auction[]` · `Auction` | Admin › Auctions |
| `GET /auctions/template/` · `POST /auctions/import/` (admins, multipart `file` .xlsx/.csv, `confirm=true` to add) | xlsx · `AuctionImportResult` | Admin › Upcoming › Upload Timetable |
| `GET /auctions/timetables/` · `GET …/<id>/file/` · `POST` (admins, multipart `title`, `union`, `season`, `file`) · `DELETE …/<id>/` | `AuctionTimetable[]` · file | Both › Upcoming › Timetables |
| `GET /unions/` (members: active only) · `POST /unions/` · `GET`/`PATCH /unions/<id>/` (admins) | `CooperativeUnion[]` · `CooperativeUnion` | Both › Cooperative Unions |
| `GET /statistics/union-sales/` (calculated from sold auctions) | `UnionSales[]` | Both › Quantity Sold |
| `GET /statistics/public/` (anyone, cached 5 min: `active_members`, `countries_reached` = distinct countries of active members, `issues_resolved` = resolved claims) | `PublicStats` | Home › stat cards |
| `GET /statistics/overview/` (admins: active members, auctions today, unresolved claims, applications awaiting review, `checked_at` after a database check) | `AdminOverview` | Admin › Overview |
| `GET /catalogue/` | `CatalogueProduct[]` | Both › Sales Catalogue |
| `GET /claims/` · `GET /claims/mine/` · `POST /claims/` (multipart: `type`, `description`, `details`, `files`) · `POST /claims/<id>/history/` `{status, message, note}` · `POST /claims/<id>/replies/` (multipart: `message`, `files`) · `POST /claims/mine/seen/` · `GET /claims/attachments/<id>/` | `AdminClaim[]` · `Claim[]` · `Claim` · `AdminClaim` · `Claim` · 204 · the file | Admin › Claims · Member › My Claims / Lodge a Claim / Reply · Admin › Claims › View |
| `GET /bulletins/` (`?include_drafts=true` for admins) | `Bulletin[]` | Member › Marketing Bulletin · Admin › Marketing Bulletins |
| `GET /announcements/` | `Announcement[]` | Admin › Announcements |
| `GET /updates/` | `MemberUpdate[]` | Member › Updates |
| `GET /exhibitions/` | `Exhibition[]` | Both › Exhibitions |
| `GET /payments/mine/` | `Payment[]` | Member › Payments |
| `GET /payments/settings/` (public) · `PATCH` (admins) | `PaymentInstructions` | Payment page · Admin › Settings |
| `POST /traders/applications/receipts/` (multipart, no login: `email`, `application_id`, `method`, `reference`, `amount`, `paid_on`, `file`) | `ApplicationStatusInfo` (201) | Payment page |
| `POST /traders/applications/<id>/receipts/<receipt_id>/confirm/` · `…/reject/` `{reason}` · `POST /traders/applications/<id>/activate/` · `GET /traders/applications/receipts/<id>/` | `ApplicationDetail` · `Activation` · file | Admin › Document Verification |
| `GET /traders/me/documents/` · `GET /traders/me/documents/<id>/` | `MemberDocument[]` · file | Member › Documents |
| `GET /staff/` | `StaffUser[]` | Admin › User Management |

Lists may be plain arrays or DRF-paginated (`{count, results}`). Errors: DRF's default `{detail}` or `{field: [messages]}`.

**Certificates are still demo only** (member Certificates section, `CertificateModal` and the public `CertificateVerify` page use sample data; `apps.certificates` is unused). The agreed direction, deferred for now: issue both certificates at activation, real data on the approved design, browser print-to-PDF, database-backed verification that follows the member's status, and a QR code linking to the Verify page.

### Frontend contract vs. current Django models

`frontend/src/api/types.ts` is the reference for what the API must return. Gaps in the current models:

- **Missing models:** Exhibition, CatalogueProduct, TraderVerification / MemberDocument (registration documents), MemberUpdate / Announcement (bulletins may cover these), staff users with roles.
- **Field/enum mismatches:** user roles are `ADMIN`/`MEMBER` but the admin UI manages `ADMIN`/`MANAGER`/`EDITOR` staff; bulletin types (`NEWS`, `MARKET_UPDATE`, …) don't cover the UI categories (Regulatory, Opportunity, Standards, Training).
- **Naming:** the frontend API client converts snake_case ↔ camelCase, so serializers should use plain DRF snake_case. Don't add `djangorestframework-camel-case` (keys would be converted twice).

### Backend status

Phase 0 (foundation), Phase 1 (auth) and Phase 2 (applications → approval → receipt-based payment → member) are done: login/refresh/logout work end to end with the frontend's API client. `GET /traders/me/` (members), `GET /traders/` (admins), member management for admins (`GET`/`PATCH /traders/<member_id>/` — details, email = login, status, valid until, last login, claim counts, and a `MemberEvent` history of status/validity/password-reset changes; `POST /traders/<member_id>/reset-password/` returns a generated temporary password once, sets `must_change_password` and blacklists the member's refresh tokens; `GET /traders/export/` CSV), `POST /auth/change-password/` `{current_password, new_password}` (returns `{user}`), and claims (`apps.claims`: members lodge with `POST /claims/` and list `GET /claims/mine/`, admins list `GET /claims/` and handle a claim from the dashboard's claim modal with `POST /claims/<claim_id>/history/` `{status?, response?, note?}`; claim IDs `TCTA-CLM-<year>-<00001>`). Every claim has an append-only history (`ClaimEvent`: author, time, status change, `message` — the conversation the member sees, from TCTA or the member — internal `note`, and `ClaimAttachment` files); lodging writes the first entry and `Claim.record()` adds the rest — a status changed in Django admin is recorded too. Members lodge with evidence (`files`, multipart), reply on their own claims (`POST /claims/<id>/replies/`), and get `attachments`, `messages` and `has_new_response` (TCTA wrote since `POST /claims/mine/seen/`); admins get the full `history`. A claim "needs reply" when the member spoke last; the admin menu badge counts those. Attachments (PDF/JPEG/PNG, 10MB, 5 per upload — `apps/claims/uploads.py`) are stored in the `private` storage (`PRIVATE_MEDIA_ROOT`, default `backend/private/`), never served by URL, and downloaded through `GET /claims/attachments/<id>/` (admins any, members their own) are live. These lists are unpaginated (the UI has no paging); claims come newest first (the member dashboard puts a newly lodged claim on top), while a claim's history and responses are oldest first. The other apps have models and migrations only; their `views.py`/`serializers.py`/`urls.py` are still empty. Next: Phase 2 (membership application → admin approval → payment → certificates), which needs decisions on the payment provider, email/SMS provider and document storage.

## Conventions

- Keep frontend and backend dependencies separate; don't add a `package.json` or Vite config at the repo root.
- Never commit `.env` files; `.env.example` is tracked.
