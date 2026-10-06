# Deploying the TCTA platform

This guide is for whoever hosts the system. It covers what to run, which settings to fill in, and what to watch out for. Developer notes live in `AGENTS.md`.

## What it is

Two separate parts in one repository:

| Part | Folder | What it is | How it's served |
|---|---|---|---|
| **Website + dashboards** | `frontend/` | React app, built into static files | Any static host or web server (nginx, Netlify, Vercel, …) |
| **API** | `backend/` | Django REST API + Django admin | Python app server (gunicorn), usually behind nginx |

The website calls the API over HTTPS, so it's simplest to give each its own address, for example `https://tcta.or.tz` (website) and `https://api.tcta.or.tz` (API).

## Before you start: images are in Git LFS

The website's photos (`frontend/public/*.webp`, `*.jpg`) are stored with **Git LFS**. Without it they download as small text placeholders and the site shows broken images.

- On a server: install `git-lfs`, then after cloning run `git lfs install && git lfs pull`.
- On Netlify, Vercel or similar: make sure Git LFS is enabled for the project.

## Backend (API)

### Needs

- **Python 3.11**
- **PostgreSQL** 13 or newer
- **Redis**, used as the shared cache for rate limits (login, the public application and contact forms). It's required in production.
- **A persistent folder for uploaded files** (applications' documents, receipts, claim evidence, news pictures, bulletins). See `PRIVATE_MEDIA_ROOT` below. It must survive redeploys and be **backed up**.
- HTTPS in front (nginx, a load balancer or the platform's own TLS). Django expects the proxy to set `X-Forwarded-Proto`.

No background-task worker is needed.

### Settings (environment variables)

Production settings are `config.settings.production` (`wsgi.py` uses them by default). Missing required values stop the app at start-up on purpose.

| Variable | Required | Example / notes |
|---|---|---|
| `DJANGO_SETTINGS_MODULE` | yes, for `manage.py` commands | `config.settings.production` (`manage.py` defaults to development settings otherwise) |
| `SECRET_KEY` | yes | A long random string. Generate one with `python -c "import secrets; print(secrets.token_urlsafe(64))"`. Keep it secret; changing it signs everyone out. |
| `ALLOWED_HOSTS` | yes | `api.tcta.or.tz` |
| `CORS_ALLOWED_ORIGINS` | yes | The website's address: `https://tcta.or.tz` (add `https://www.tcta.or.tz` if used) |
| `CSRF_TRUSTED_ORIGINS` | for Django admin | `https://api.tcta.or.tz` |
| `DB_ENGINE` | no | Defaults to PostgreSQL |
| `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST`, `DB_PORT` | yes | Your PostgreSQL database |
| `DB_CONN_MAX_AGE` | no | Seconds each worker keeps its database connection open for reuse; `60` by default. Set `0` if you put a connection pooler (e.g. PgBouncer in transaction mode) in front of PostgreSQL |
| `REDIS_CACHE_URL` | yes | `redis://localhost:6379/1` |
| `PRIVATE_MEDIA_ROOT` | strongly recommended | An absolute path on persistent storage, e.g. `/srv/tcta/private`. Defaults to `backend/private/` inside the code folder, which a redeploy may wipe. |
| `EMAIL_HOST`, `EMAIL_HOST_USER`, `EMAIL_HOST_PASSWORD` | once TCTA picks a provider | **No email provider has been chosen yet.** The system already writes its emails (forgot password, new accounts, ...); without `EMAIL_HOST` they only go to the server log. Fill these in and they go out by SMTP, no code change. |
| `EMAIL_PORT`, `EMAIL_USE_TLS`, `DEFAULT_FROM_EMAIL` | no | `587`, `True`, `noreply@tcta.or.tz` |
| `FRONTEND_URL` | no | The website address used in email links; defaults to the first `CORS_ALLOWED_ORIGINS` entry |
| `TCTA_NOTIFY_EMAILS` | no | TCTA's inbox(es) for notices about new applications, receipts, messages and claims, comma-separated |
| `PASSWORD_LINK_DAYS` | no | How long emailed set-password links work; `3` |
| `SECURE_SSL_REDIRECT` | no | `True` by default; set `False` only if your proxy already forces HTTPS and redirects loop |
| `SECURE_HSTS_SECONDS` | no | 30 days by default. Start lower (e.g. `3600`) until HTTPS is confirmed working |
| `JWT_ACCESS_MINUTES`, `JWT_REFRESH_DAYS` | no | `30`, `7` |
| `LOGIN_THROTTLE_RATE`, `APPLICATION_THROTTLE_RATE`, `CONTACT_THROTTLE_RATE`, `PASSWORD_RESET_THROTTLE_RATE` | no | `10/min`, `10/hour`, `5/hour`, `5/hour` (per IP) |
| `LOG_LEVEL` | no | `INFO` |

`backend/.env.example` lists the same names for local use. **Never commit a real `.env` file.**

### First deploy

From `backend/`, with the variables set:

```sh
pip install -r requirements.txt
python manage.py migrate                 # creates tables and loads the 10 cooperative unions
python manage.py collectstatic --noinput # Django admin's CSS/JS, served by WhiteNoise
python manage.py createsuperuser         # the first TCTA admin (email + password)
gunicorn --bind 0.0.0.0:8000 --workers 4 config.wsgi:application
```

The included `backend/Dockerfile` does `collectstatic` and starts gunicorn the same way; run `migrate` as a release step before starting new containers. `docker-compose.yml` is for local development only (it uses development settings and test passwords).

After the first admin signs in, they add the other staff in **Admin › User Management**.

### Every later deploy

```sh
git pull && git lfs pull
pip install -r requirements.txt
python manage.py migrate
python manage.py collectstatic --noinput
# restart gunicorn
```

### Checks

- `python manage.py check --deploy` should report no problems.
- `https://api.tcta.or.tz/admin/` shows the Django admin login (for IT only; TCTA staff use the website's admin dashboard).
- `https://api.tcta.or.tz/api/statistics/public/` returns JSON like `{"active_members": 0, ...}`.

## Frontend (website and dashboards)

### Needs

- **Node.js 22** (to build only; the result is static files)

### Build settings

Vite reads these **at build time**, so set them before `npm run build` and rebuild after changing them:

| Variable | Value |
|---|---|
| `VITE_API_URL` | The API's address, no trailing slash: `https://api.tcta.or.tz` |
| `VITE_LIVE_FEATURES` | `auth,myProfile,traders,myClaims,claims,applications,myPayments,myDocuments,unions,upcomingAuctions,ongoingAuctions,completedAuctions,unionSales,auctionTimetables,adminOverview,publicStats,news,adminNews,events,adminEvents,bulletins,adminBulletins,contact,adminMessages,staffUsers,seasonStats,reports,myRenewal` |

That list is every feature the API supports today. **Don't use `VITE_USE_MOCKS=false` yet**: a few dashboard sections (Sales Catalogue) have no API behind them and would show an error instead of their sample content.

### Build

From `frontend/`:

```sh
npm ci
npm run build      # output in frontend/dist/
```

Upload `frontend/dist/` to the static host.

### Important: serve `index.html` for every address

The site uses addresses like `/about`, `/news/12` and `/dashboard`. The server must answer **any path that isn't a real file with `index.html`**, otherwise refreshing a page gives "404 Not Found".

- **nginx**: `location / { try_files $uri /index.html; }`
- **Netlify**: a `_redirects` file containing `/*  /index.html  200`
- **Vercel**: a rewrite of `/(.*)` to `/index.html`

## Daily job: renewal reminders

Once a day, run this from the backend folder with the production settings, for example from cron at 07:00:

```
0 7 * * * cd /srv/tcta/backend && DJANGO_SETTINGS_MODULE=config.settings.production .venv/bin/python manage.py send_renewal_reminders
```

It emails each member the renewal reminder now due (when renewal opens 60 days before the end, 14 days before, on the day it ends, and when the 30 days of full access are over), each one only once. Running it twice in a day sends nothing new. It prints how many it sent.

## Security and backups

- Back up the **PostgreSQL database** and the **`PRIVATE_MEDIA_ROOT` folder** together, daily, and test a restore. Uploaded documents exist only there.
- Keep `SECRET_KEY`, database and email passwords out of the repository and out of chat messages.
- Only the website's address should be in `CORS_ALLOWED_ORIGINS`.

## Not finished yet (shown with sample content)

So nobody is surprised when testing:

- **Sales Catalogue** shows sample products.
- **Certificates** and the public **Verify Certificate** page are demos (waiting for the client's certificate template).
- **Settings › General / Email** buttons don't do anything yet.
- **Emails stay in the server log** until `EMAIL_HOST` is set. New members and staff also get a temporary password shown once on screen, for the admin to pass on in the meantime.
- Staff roles (Admin / Manager / Editor) are labels only; every staff account has full access for now.
