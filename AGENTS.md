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
npm run build      # outputs dist/
npm test           # vitest
```

- `src/main.tsx` mounts `src/App.tsx`; `index.html` is the HTML shell (title and meta tags live there).
- Navigation is state-based: `App.tsx` holds `page` in `useState` and renders the matching component from `src/pages/`. There is no router library — to add a page, extend the `Page` union in `src/types.ts` and add a `{page === '...' && <NewPage />}` line in `App.tsx`. Components navigate via the `NavCtx` context exported from `App.tsx`.
- `src/components/shared/` — reusable UI (Button, Card, Modal, Input, AdminTable, Charts, Navigation), exported via `shared/index.ts`.
- `src/components/AdminDashboard/`, `MemberDashboard/`, `Public/` — page-specific sections.
- `src/types/` — TypeScript types by area (admin, auth, member, public).
- `src/constants/` — strings and theme tokens.
- `src/data/sample*.ts` — mock data; there is no API client yet and the frontend does not call the backend.
- `public/` — static files served from `/` (images are referenced as `/cahsnuts_image1.webp`, etc.).
- `@` is aliased to `src/` in both `vite.config.ts` and `vitest.config.ts`.

Styling: Tailwind utility classes in JSX. Global CSS and Tailwind v4 theme customization go in `src/index.css` (keep `@import 'tailwindcss';` first). There is no Tailwind or PostCSS config file.

Tests sit next to components as `*.test.tsx`; setup is `src/tests/setup.ts`. 26 tests currently fail (pre-existing); don't assume a red suite was caused by your change — compare against the failing list.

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
