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

- `src/main.tsx` mounts `src/App.tsx`; `index.html` is the HTML shell (title and meta tags live there).
- Navigation is state-based: `App.tsx` holds `page` in `useState` and renders the matching component from `src/pages/`. There is no router library — to add a page, extend the `Page` union in `src/types.ts` and add a `{page === '...' && <NewPage />}` line in `App.tsx`. Components navigate via `useNav()` and read shared state via `useAppCtx()`, both exported from `App.tsx`.
- `src/pages/` — one file per page. Data is hard-coded inside each page; there is no API client yet and the frontend does not call the backend.
- `src/components/` — `Navbar`, `Footer` (site layout) and `Reveal` (scroll-in animation). `src/hooks/useGlobalReveal.ts` animates `.reveal-section` / `.reveal-card` elements.
- `src/types.ts` — shared types (`Page`, `AppStage`, `RegFormData`, `Director`).
- `public/` — static files served from `/` (images are referenced as `/cahsnuts_image1.webp`, etc.).
- `@` is aliased to `src/` in both `vite.config.ts` and `vitest.config.ts`.

Styling: Tailwind utility classes plus many inline `style={{}}` objects with hard-coded brand colours (e.g. `#1B3D2B` green, `#E0D8CE` border). Global CSS goes in `src/index.css` (keep `@import 'tailwindcss';` first). There is no Tailwind or PostCSS config file.

Tests: `src/pages/pages.test.tsx` renders every page; `src/App.test.tsx` renders the app shell. Setup (`src/tests/setup.ts`) mocks `matchMedia`, `IntersectionObserver` and `scrollTo`, and clears `localStorage` after each test. The suite must stay green.

### Known frontend issues (not yet fixed)

- **Auth is a client-side demo.** `App.tsx` logs anyone in as admin when the URL path contains `/admin`; `Login.tsx` hard-codes `admin@tcta.or.tz` / `admin123`; login state lives in `localStorage`. Replace with backend auth before going live.
- `Dashboard.tsx` (~1,340 lines) and `AdminDashboard.tsx` (~1,030 lines) hold every section inline; split into per-section components without changing markup.
- No URLs per page: refresh returns to Home and the browser back button leaves the site.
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

### Backend status — early scaffold, does not start yet

Only `models.py` is written in each app; `views.py`, `serializers.py`, `urls.py`, `admin.py`, `tests.py` are empty. Known blockers:

- `apps.auth` has the default app label `auth`, which collides with `django.contrib.auth`. `AUTH_USER_MODEL = "auth.User"` is ambiguous for the same reason. Fix by renaming the app or giving it a unique `label` in an `apps.py`.
- `config/urls.py` includes each app's `urls.py`, but those files are empty (and `apps/auth/urls.py` doesn't exist).
- The debug toolbar include uses `django_debug_toolbar.urls`; the module is `debug_toolbar`.
- CORS/CSRF origins default to `http://localhost:3000`, but the Vite dev server runs on 5173.

## Conventions

- Keep frontend and backend dependencies separate; don't add a `package.json` or Vite config at the repo root.
- Never commit `.env` files; `.env.example` is tracked.
