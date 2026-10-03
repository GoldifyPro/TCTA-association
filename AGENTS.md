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
```

**The design is client-approved.** Refactors must not change what renders. Before/after a refactor, compare the rendered HTML of affected pages (e.g. `renderToStaticMarkup`) to prove it is identical.

- `src/main.tsx` wraps `src/App.tsx` in React Router's `BrowserRouter`; `index.html` is the HTML shell (title and meta tags live there).
- Routing (React Router 7, imported from `react-router`): `src/navigation.ts` maps each `Page` key to a URL in `PAGE_PATHS` (e.g. `app-status` → `/application-status`, `admin-dashboard` → `/admin`). `App.tsx` declares the `<Routes>`; unknown paths redirect to `/`. To add a page: extend the `Page` union in `src/types.ts`, add its path to `PAGE_PATHS`, and add it to `PUBLIC_PAGES` (or a guarded `<Route>`) in `App.tsx`.
- Components navigate with `useNav()` (`navigate('about')` — takes a `Page` key, not a URL, and scrolls to top) and get the current page with `useCurrentPage()`, both from `src/navigation.ts`. Shared registration/certificate state comes from `useAppCtx()` in `src/AppContext.tsx`. Don't import from `App.tsx` (avoids circular imports).
- `/dashboard` and `/admin` render without Navbar/Footer.
- **Auth:** `src/auth/AuthContext.tsx` (`AuthProvider`, `useAuth()` → `{ user, login, logout }`) holds the signed-in `AuthUser` (`role: 'MEMBER' | 'ADMIN'`). The session (`{ user, accessToken, refreshToken }`) is stored under the single `localStorage` key `tcta.session` via `src/auth/session.ts`, which validates it on load. `src/auth/RequireRole.tsx` guards `/dashboard` (MEMBER) and `/admin` (ADMIN): signed out → shows `Login` in place; wrong role → redirects to that role's dashboard. `src/api/auth.ts` does the login call — `POST {VITE_API_URL}/api/auth/login/` with `{ email, password }`, expecting a `Session` — or, in mock mode, `src/mocks/auth.ts` (demo admin `admin@tcta.or.tz` / `admin123`, any other credentials → member). Token refresh/expiry is not handled yet.
- **Environment** (`frontend/.env.example`): `VITE_API_URL` (backend origin) and `VITE_USE_MOCKS` (default on; `false` = use the backend). With mocks off, `vite.config.ts` stubs `src/mocks/auth.ts` and the login page hides the demo-credentials line, so no demo credentials ship. Dashboard sample data (`src/mocks/*`) is still imported directly until the API client lands.
- Production hosting must serve `index.html` for every path (SPA fallback), otherwise deep links like `/about` 404 on refresh. Vite's dev and preview servers already do this.
- `src/pages/` — one file per page. There is no API client yet and the frontend does not call the backend.
- **Data contract:** `src/api/types.ts` defines the shapes the frontend expects from the API (camelCase fields, raw values: numbers, `YYYY-MM-DD` dates, UPPER_SNAKE enum codes). Dashboard sections read typed sample data from `src/mocks/*.ts` (grouped by domain: traders, market, claims, content, accounts); these imports are what the API client will replace. Never put display strings like `'8,500 TZS/kg'` or `'15 Sep 2026'` in data — format at render time with `src/lib/format.ts` (date/number/currency formatters and enum → label maps such as `CLAIM_STATUS_LABELS`). Dates are parsed by hand so they don't shift with the viewer's timezone.
- Not yet typed (still literal JSX/arrays): dashboard statistics and admin overview cards, the member Account section, and the public pages' content (news, events, team, etc. — defined as arrays at the top of each page file).
- Dashboards are split by section. `pages/Dashboard.tsx` (member) and `pages/AdminDashboard.tsx` hold only the selected-section state and layout; the pieces live in `pages/member-dashboard/` and `pages/admin-dashboard/`: `sections/*Section.tsx` (one per sidebar entry), header, sidebar, mobile menu/selector, modals, `navItems.tsx` (sidebar entries) and `types.ts` (the `Section` / `AdminSection` unions). To add a dashboard section: add the key to the union, an entry to `navItems.tsx`, a `sections/` component, and a `{section === '...' && <X />}` line in the parent. Sections are presentational; state shared between sections (e.g. member claims) stays in the parent and is passed as props.
- `src/components/` — `Navbar`, `Footer` (site layout) and `Reveal` (scroll-in animation). `src/hooks/useGlobalReveal.ts` animates `.reveal-section` / `.reveal-card` elements.
- `src/types.ts` — shared types (`Page`, `AppStage`, `RegFormData`, `Director`).
- `public/` — static files served from `/` (images are referenced as `/cahsnuts_image1.webp`, etc.).
- `@` is aliased to `src/` in both `vite.config.ts` and `vitest.config.ts`.

Styling: Tailwind utility classes plus many inline `style={{}}` objects with hard-coded brand colours (e.g. `#1B3D2B` green, `#E0D8CE` border). Global CSS goes in `src/index.css` (keep `@import 'tailwindcss';` first). There is no Tailwind or PostCSS config file.

Tests: `src/pages/pages.test.tsx` renders every page (inside a `MemoryRouter`); `src/App.test.tsx` covers routing and auth (deep links, unknown-path redirect, navbar navigation, member/admin login, role guards, session restore, sign-out); `src/lib/format.test.ts` covers the formatters; wrap components in `Providers` from `src/tests/providers.tsx` (router + auth) and use `signInAs(role)` to start signed in; `src/pages/dashboards.test.tsx` covers dashboard section switching, the claim flow and the document preview. Setup (`src/tests/setup.ts`) mocks `matchMedia`, `IntersectionObserver` and `scrollTo`, and clears `localStorage` after each test. The suite must stay green.

### Known frontend issues (not yet fixed)

- **Login is mock-only until the backend exists.** The real `POST /api/auth/login/` call is written but untested against a server; access-token refresh and expiry handling still need adding with the API client. Tokens live in `localStorage` (readable by any script on the page) — consider httpOnly cookies when designing backend auth.
- **Member dashboard is blank below the top bar on screens narrower than `lg` (1024px):** its sidebar and `<main>` both have `hidden lg:block`, so the `MobileSectionSelector` inside `<main>` is never visible either. Needs a design decision before fixing.
- Dashboard sections are not yet in the URL (refresh returns to the default section).
- The JS bundle is ~520 KB (one chunk); add route-level code splitting (`React.lazy`) when convenient.
- On mobile, the admin "Auctions" menu item shows an empty section (no submenu, unlike desktop).

## Backend (`backend/`)

```
cd backend
cp .env.example .env     # then fill in values
docker compose up        # postgres :5432, redis :6379, django :8000, celery worker
```

- `manage.py` and Celery default to `config.settings.development`; `config/wsgi.py` defaults to `config.settings.production`. Shared settings are in `config/settings/base.py`, read from `.env` via python-decouple.
- Domain apps live in `apps/`: `auth`, `traders`, `auctions`, `certificates`, `unions`, `payments`, `bulletins`, `statistics`. Each is registered as `apps.<name>` and routed at `/api/<name>/` in `config/urls.py`.
- Python 3.11 (see `Dockerfile`). Tooling: pytest + pytest-django, black, isort, flake8.

### Frontend contract vs. current Django models

`frontend/src/api/types.ts` is the reference for what the API must return. Gaps in the current models:

- **Missing models:** Claim (member claims — no app exists), Exhibition, CatalogueProduct, UnionSales (quantity sold per union), TraderVerification / MemberDocument (registration documents), MemberUpdate / Announcement (bulletins may cover these), staff users with roles.
- **Field/enum mismatches:** payments default `currency="USD"` but the UI is TZS-only; payment types need `REGISTRATION_FEE` (model has `MEMBERSHIP_FEE`); auction `quantity` + `unit="kg"` vs UI tonnes; auction status `CLOSED` vs UI result `SOLD`/`UNSOLD`; user roles are `ADMIN`/`MEMBER` but the admin UI manages `ADMIN`/`MANAGER`/`EDITOR` staff; bulletin types (`NEWS`, `MARKET_UPDATE`, …) don't cover the UI categories (Regulatory, Opportunity, Standards, Training).
- **Naming:** DRF returns snake_case by default; the frontend types are camelCase. Either add `djangorestframework-camel-case` on the backend or convert in the frontend API client — decide once, before writing serializers.

### Backend status — early scaffold, does not start yet

Only `models.py` is written in each app; `views.py`, `serializers.py`, `urls.py`, `admin.py`, `tests.py` are empty. Known blockers:

- `apps.auth` has the default app label `auth`, which collides with `django.contrib.auth`. `AUTH_USER_MODEL = "auth.User"` is ambiguous for the same reason. Fix by renaming the app or giving it a unique `label` in an `apps.py`.
- `config/urls.py` includes each app's `urls.py`, but those files are empty (and `apps/auth/urls.py` doesn't exist).
- The debug toolbar include uses `django_debug_toolbar.urls`; the module is `debug_toolbar`.
- CORS/CSRF origins default to `http://localhost:3000`, but the Vite dev server runs on 5173.

## Conventions

- Keep frontend and backend dependencies separate; don't add a `package.json` or Vite config at the repo root.
- Never commit `.env` files; `.env.example` is tracked.
