# Deploying the TCTA platform

This guide is for whoever hosts the system. It covers what to run, which settings to fill in, and what to watch out for. Developer notes live in `AGENTS.md`.

## What it is

Two separate parts in one repository:

| Part | Folder | What it is | How it's served |
|---|---|---|---|
| **Website + dashboards** | `frontend/` | React app, built into static files | Any static host or web server (nginx, Netlify, Vercel, …) |
| **API** | `backend/` | Django REST API + Django admin | Python app server (gunicorn), usually behind nginx |

The website calls the API over HTTPS, so it's simplest to give each its own address, for example `https://tcta.co.tz` (website) and `https://api.tcta.co.tz` (API).

## Small server without Docker (recommended)

The simplest setup for one modest Linux server (Ubuntu or Debian): **one address** for everything, for example `https://tcta.co.tz`. nginx serves the website and passes `/api/`, `/admin/` and `/static/` to Django. One HTTPS certificate, no CORS to configure, and the ready-made website build works as it is.

**Nothing is built on the server** (no Docker, no Node.js): GitHub builds the website after every push to `main`, and you upload the result.

### Space it needs

| Part | Size |
|---|---|
| Website (ready-made build) | about 2 MB |
| Code (`git clone`, with photos) | about 5 MB |
| Python packages (`.venv`) | about 150 to 200 MB |
| PostgreSQL | about 50 to 100 MB to start, growing slowly |
| Uploaded files (`PRIVATE_MEDIA_ROOT`) | grows with use: registration documents, receipts and claim evidence, up to 10 MB each. Roughly 0.5 GB a year for 100 applications; watch this folder |
| Backups | one copy of the database and uploads per day kept; size them to match |

Under 1 GB to start, plus the operating system. Memory: 1 GB is enough with 2 gunicorn workers. Redis is optional: without it the rate limits use a small folder on disk.

### 1. Install the system packages

```sh
sudo apt install python3.11 python3.11-venv postgresql nginx git git-lfs certbot python3-certbot-nginx
```

### 2. Database

```sh
sudo -u postgres createuser tcta --pwprompt
sudo -u postgres createdb tcta --owner tcta
```

### 3. Code and Python packages

```sh
sudo mkdir -p /srv/tcta/private /srv/tcta/website && sudo chown -R $USER /srv/tcta
cd /srv/tcta
git clone https://github.com/GoldifyPro/TCTA-association.git code
cd code && git lfs install && git lfs pull
cd backend
python3.11 -m venv .venv
.venv/bin/pip install --no-cache-dir -r requirements.txt
```

### 4. Settings: `/srv/tcta/code/backend/.env`

```
DJANGO_SETTINGS_MODULE=config.settings.production
SECRET_KEY=<long random string>
ALLOWED_HOSTS=tcta.co.tz
CORS_ALLOWED_ORIGINS=https://tcta.co.tz
CSRF_TRUSTED_ORIGINS=https://tcta.co.tz
DB_NAME=tcta
DB_USER=tcta
DB_PASSWORD=<the database password>
DB_HOST=localhost
PRIVATE_MEDIA_ROOT=/srv/tcta/private
EMAIL_HOST=mail.tcta.co.tz
EMAIL_PORT=587
EMAIL_USE_TLS=True
EMAIL_HOST_USER=info@tcta.co.tz
EMAIL_HOST_PASSWORD=<the mailbox password>
DEFAULT_FROM_EMAIL=TCTA <info@tcta.co.tz>
TCTA_NOTIFY_EMAILS=info@tcta.co.tz
```

The full list is under **Settings** below. Keep this file private (`chmod 600 .env`); the mailbox password goes **only** here, never in the repository or a chat.

**Email:** TCTA's mailbox `info@tcta.co.tz` is on its own mail server, `mail.tcta.co.tz` (port 587 with STARTTLS; SPF, DKIM and DMARC are already set up for the domain). The sender (`DEFAULT_FROM_EMAIL`) must be that same mailbox, or the server may refuse the email or it may land in spam.

### 5. Prepare Django

```sh
cd /srv/tcta/code/backend
.venv/bin/python manage.py migrate
.venv/bin/python manage.py collectstatic --noinput
.venv/bin/python manage.py createsuperuser
.venv/bin/python manage.py check --deploy
.venv/bin/python manage.py sendtestemail you@gmail.com   # check it arrives, and not in spam
```

### 6. Keep Django running: `/etc/systemd/system/tcta.service`

```ini
[Unit]
Description=TCTA API
After=network.target postgresql.service

[Service]
User=<your user>
WorkingDirectory=/srv/tcta/code/backend
ExecStart=/srv/tcta/code/backend/.venv/bin/gunicorn --bind 127.0.0.1:8000 --workers 2 --timeout 60 config.wsgi:application
Restart=always

[Install]
WantedBy=multi-user.target
```

```sh
sudo systemctl daemon-reload && sudo systemctl enable --now tcta
```

### 7. The website

On GitHub: **Actions** › the latest run on `main` › **Artifacts** › download **tcta-website**. Unzip it into `/srv/tcta/website/` so that `/srv/tcta/website/index.html` exists.

It is built for this one-address setup with every live feature. To build it for a separate API address instead, set the repository variable `VITE_API_URL` (Settings › Secrets and variables › Actions › Variables) and push again.

### 8. nginx: `/etc/nginx/sites-available/tcta`

```nginx
server {
    server_name tcta.co.tz;
    root /srv/tcta/website;

    # Registration uploads several documents of up to 10 MB each.
    client_max_body_size 100M;

    location ~ ^/(api|admin|static)/ {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 60s;
    }

    # The admin's PDF viewer loads a .mjs file; older nginx versions don't know that type.
    location ~ \.mjs$ {
        types { }
        default_type application/javascript;
    }

    location / {
        try_files $uri /index.html;
    }
}
```

```sh
sudo ln -s /etc/nginx/sites-available/tcta /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d tcta.co.tz
```

### 9. Daily jobs (`crontab -e`)

```
0 7 * * * cd /srv/tcta/code/backend && .venv/bin/python manage.py send_renewal_reminders
30 2 * * * pg_dump tcta | gzip > /srv/tcta/backups/db-$(date +\%a).sql.gz && tar czf /srv/tcta/backups/private-$(date +\%a).tar.gz -C /srv/tcta private
```

The backup line keeps one copy per weekday (seven in all) in `/srv/tcta/backups` (create it first). Copy them **off the server** too, regularly.

### 10. Check

- `https://tcta.co.tz` shows the website; refreshing `https://tcta.co.tz/about` still works.
- `https://tcta.co.tz/api/statistics/public/` returns JSON.
- Sign in at `https://tcta.co.tz/admin` with the superuser, and add staff in **User Management**.

### Updating later

```sh
cd /srv/tcta/code && git pull && git lfs pull
cd backend
.venv/bin/pip install --no-cache-dir -r requirements.txt
.venv/bin/python manage.py migrate
.venv/bin/python manage.py collectstatic --noinput
sudo systemctl restart tcta
```

Then download the new **tcta-website** build and replace the contents of `/srv/tcta/website/`.

## Before you start: images are in Git LFS

The website's photos (`frontend/public/*.webp`, `*.jpg`) are stored with **Git LFS**. Without it they download as small text placeholders and the site shows broken images.

- On a server: install `git-lfs`, then after cloning run `git lfs install && git lfs pull`.
- On Netlify, Vercel or similar: make sure Git LFS is enabled for the project.

## Backend (API)

### Needs

- **Python 3.11**
- **PostgreSQL** 13 or newer
- **Redis** (optional), as the shared cache for rate limits (login, the public application and contact forms). Without it they use a folder on disk (`FILE_CACHE_DIR`, default `backend/cache/`), which is fine on one server.
- **A persistent folder for uploaded files** (applications' documents, receipts, claim evidence, news pictures, bulletins). See `PRIVATE_MEDIA_ROOT` below. It must survive redeploys and be **backed up**.
- HTTPS in front (nginx, a load balancer or the platform's own TLS). Django expects the proxy to set `X-Forwarded-Proto`.

No background-task worker is needed.

### Settings (environment variables)

Production settings are `config.settings.production` (`wsgi.py` uses them by default). Missing required values stop the app at start-up on purpose.

| Variable | Required | Example / notes |
|---|---|---|
| `DJANGO_SETTINGS_MODULE` | yes, for `manage.py` commands | `config.settings.production`, in the environment or in `backend/.env` (`manage.py` defaults to development settings otherwise) |
| `SECRET_KEY` | yes | A long random string. Generate one with `python -c "import secrets; print(secrets.token_urlsafe(64))"`. Keep it secret; changing it signs everyone out. |
| `ALLOWED_HOSTS` | yes | `api.tcta.co.tz` |
| `CORS_ALLOWED_ORIGINS` | yes | The website's address: `https://tcta.co.tz` (add `https://www.tcta.co.tz` if used) |
| `CSRF_TRUSTED_ORIGINS` | for Django admin | `https://api.tcta.co.tz` |
| `DB_ENGINE` | no | Defaults to PostgreSQL |
| `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST`, `DB_PORT` | yes | Your PostgreSQL database |
| `DB_CONN_MAX_AGE` | no | Seconds each worker keeps its database connection open for reuse; `60` by default. Set `0` if you put a connection pooler (e.g. PgBouncer in transaction mode) in front of PostgreSQL |
| `REDIS_CACHE_URL` | no | `redis://localhost:6379/1`; leave out to keep the cache on disk (`FILE_CACHE_DIR`) |
| `PRIVATE_MEDIA_ROOT` | strongly recommended | An absolute path on persistent storage, e.g. `/srv/tcta/private`. Defaults to `backend/private/` inside the code folder, which a redeploy may wipe. |
| `EMAIL_HOST`, `EMAIL_HOST_USER`, `EMAIL_HOST_PASSWORD` | yes, for emails | `mail.tcta.co.tz`, `info@tcta.co.tz` and the mailbox password. Without `EMAIL_HOST` the emails (forgot password, new accounts, notices, reminders) only go to the server log. |
| `EMAIL_PORT`, `EMAIL_USE_TLS`, `DEFAULT_FROM_EMAIL` | no | `587`, `True`; `DEFAULT_FROM_EMAIL` must be the mailbox itself: `TCTA <info@tcta.co.tz>` |
| `FRONTEND_URL` | no | The website address used in email links; defaults to the first `CORS_ALLOWED_ORIGINS` entry |
| `EMAIL_TIMEOUT` | no | `20`: seconds to wait for the mail server before giving up |
| `EMAIL_DOMAIN_CHECK` | no | `True`: refuse email addresses whose domain can't receive mail (Contact form, replies). Needs outgoing DNS; a failed lookup never blocks anyone |
| `DELETED_MESSAGES_DAYS` | no | `30`: how long Admin › Messages › Deleted keeps a message before removing it for good |
| `TCTA_NOTIFY_EMAILS` | no | TCTA's inbox(es) for notices about new applications, receipts, messages and claims, comma-separated |
| `PASSWORD_LINK_DAYS` | no | How long emailed set-password links work; `3` |
| `SECURE_SSL_REDIRECT` | no | `True` by default; set `False` only if your proxy already forces HTTPS and redirects loop |
| `NUM_PROXIES` | no | `1` by default: the number of proxies (nginx, load balancer) in front of Django. Rate limits count per visitor IP, taken from the address the nearest proxy adds to `X-Forwarded-For`; set it to `2` behind a load balancer plus nginx, or `0` with no proxy, otherwise visitors can dodge the limits or share one |
| `SECURE_HSTS_SECONDS` | no | 30 days by default. Start lower (e.g. `3600`) until HTTPS is confirmed working |
| `JWT_ACCESS_MINUTES`, `JWT_REFRESH_DAYS` | no | `30`, `7`: members stay signed in until they haven't used the system for 7 days |
| `REFRESH_COOKIE_SECURE`, `REFRESH_COOKIE_SAMESITE` | no | `True`, `Lax`. Sign-in uses an httpOnly cookie. `Lax` works for one address and for `tcta.co.tz` + `api.tcta.co.tz`; only a website and API on **different domains** need `None` |
| `STAFF_SESSION_HOURS` | no | `2`: the server ends a staff session unused for this long. (The admin dashboard itself signs staff out after 30 minutes without activity, with a one-minute warning.) |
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

For a small server, prefer the **Small server without Docker** steps above. The included `backend/Dockerfile` does `collectstatic` and starts gunicorn the same way, for hosts that do use containers; run `migrate` as a release step before starting new containers. `docker-compose.yml` is for local development only (it uses development settings and test passwords).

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
- `https://api.tcta.co.tz/admin/` shows the Django admin login (for IT only; TCTA staff use the website's admin dashboard).
- `https://api.tcta.co.tz/api/statistics/public/` returns JSON like `{"active_members": 0, ...}`.

## Frontend (website and dashboards)

### Needs

- **Node.js 22** (to build only; the result is static files)

### Build settings

Vite reads these **at build time**, so set them before `npm run build` and rebuild after changing them:

| Variable | Value |
|---|---|
| `VITE_API_URL` | The API's address, no trailing slash: `https://api.tcta.co.tz` |
| `VITE_LIVE_FEATURES` | `auth,myProfile,traders,myClaims,claims,applications,myPayments,myDocuments,unions,upcomingAuctions,ongoingAuctions,completedAuctions,unionSales,auctionTimetables,adminOverview,publicStats,news,adminNews,events,adminEvents,bulletins,adminBulletins,contact,adminMessages,staffUsers,seasonStats,reports,myRenewal,siteSettings,products,adminProducts` |

That list is every feature the API supports today. **Don't use `VITE_USE_MOCKS=false` yet**: a few dashboard sections (Sales Catalogue) have no API behind them and would show an error instead of their sample content.

### Build

From `frontend/`:

```sh
npm ci
npm run build      # output in frontend/dist/
```

Upload `frontend/dist/` to the static host. Or skip building: GitHub builds it after every push to `main` (Actions › latest run › Artifacts › **tcta-website**); see the small-server steps.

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
- **Emails stay in the server log** until the `EMAIL_*` settings are filled in. After filling them in, sign in as an admin and use **Settings › Email › Send test email**: it reports the mail server's reason if it fails (wrong password, server unreachable). New members and staff also get a temporary password shown once on screen, as a fallback.
- Staff roles (Admin / Manager / Editor) are labels only; every staff account has full access for now.
