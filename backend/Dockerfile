FROM python:3.11-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

WORKDIR /app

RUN apt-get update \
    && apt-get install -y --no-install-recommends postgresql-client \
    && rm -rf /var/lib/apt/lists/*

# docker-compose builds with requirements-dev.txt for local development.
ARG REQUIREMENTS=requirements.txt
COPY requirements.txt requirements-dev.txt ./
RUN pip install --no-cache-dir -r ${REQUIREMENTS}

COPY . .

RUN useradd --create-home app && mkdir -p staticfiles media && chown -R app:app /app
USER app

EXPOSE 8000

# Static files are collected at start-up because the production settings need runtime secrets.
CMD ["sh", "-c", "python manage.py collectstatic --noinput --settings=config.settings.production && gunicorn --bind 0.0.0.0:8000 --workers 4 config.wsgi:application"]
