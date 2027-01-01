# Deployment Guide — Email Campaign Management Platform

Production deployment runs on a VPS with **Docker Compose + Traefik** (`docker-compose.yml`), while local Docker development uses **`docker-compose.dev.yml`** (native local development without Docker is documented in `AGENTS.md`).

| Environment | Compose File | Services |
|---|---|---|
| **Production (VPS)** | `docker-compose.yml` | Traefik-routed `backend`, `media` (read-only Nginx for `/media/*`), `frontend`; internal-only `database`, `redis`, `celery`, `celery-beat` |
| **Local Development** | `docker-compose.dev.yml` | `database:5432`, `redis:6379`, `backend:8001`, `celery`, `celery-beat`, `frontend:3001` |

---

## Production Architecture (Traefik + Media Sidecar)

```text
Internet → Cloudflare (SSL) → Traefik (traefik_proxy network)
                                 ├─ emailcampaign-api.musfiqdehan.com/media/* → media (nginx:1.27-alpine, read-only, nosniff + CSP sandbox)
                                 ├─ emailcampaign-api.musfiqdehan.com/*       → backend (Daphne :8001, WhiteNoise for /static/*, WS on /ws/*)
                                 └─ emailcampaign.musfiqdehan.com/*           → frontend (Next.js :3001)

Internal network (ecmp_network — NOT attached to traefik_proxy):
  ├─ PostgreSQL 17.5 (database)
  ├─ Redis 7 (redis — DB 0 Celery, DB 1 Cache/Throttles, DB 2 Channels)
  ├─ Celery Worker (celery)
  └─ Celery Beat (celery-beat)
```

---

## Production Setup (VPS)

### 1. Required `.env` Settings (Production)

Create `.env` at the repository root (based on `backend/.env.example`) and set production security values:

```bash
DEBUG=False
SECRET_KEY=<generate with secrets.token_urlsafe(50)>
SIGNING_KEY=<generate with secrets.token_urlsafe(50)>
EMAIL_CONFIG_ENCRYPTION_KEY=<python manage.py generate_encryption_key>
ALLOWED_HOSTS=emailcampaign-api.musfiqdehan.com

# Shared HttpOnly cookie domain for frontend + API subdomains
AUTH_COOKIE_DOMAIN=.musfiqdehan.com
AUTH_COOKIE_SECURE=True
AUTH_COOKIE_SAMESITE=Lax

# Webhook verification secrets
SENDGRID_WEBHOOK_VERIFY=True
SENDGRID_WEBHOOK_PUBLIC_KEY=<SendGrid ECDSA public key>
SENDGRID_INBOUND_SECRET=<random secret>
BREVO_WEBHOOK_SECRET=<random secret>
```

### 2. Build & Deploy

```bash
docker compose build --no-cache
docker compose up -d
docker compose ps
```

### 3. Post-Deploy Verification

```bash
curl -I https://emailcampaign-api.musfiqdehan.com/api/v1/live/
curl -I https://emailcampaign-api.musfiqdehan.com/api/v1/healthz/
curl -I https://emailcampaign.musfiqdehan.com
docker compose exec backend python manage.py check --deploy
```

---

## Local Development with Docker

```bash
cp backend/.env.example backend/.env
# Fill in SECRET_KEY, SIGNING_KEY, EMAIL_CONFIG_ENCRYPTION_KEY (optional in DEBUG=True)
docker compose -f docker-compose.dev.yml up --build
```

- Backend API & WebSockets: `http://localhost:8001`
- Frontend Dashboard: `http://localhost:3001`
- PostgreSQL: `localhost:5432`
- Redis: `localhost:6379`
