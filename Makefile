# ==========================================================================
# Email Campaign Management Platform — Makefile
# ==========================================================================
# Run `make` or `make help` to see all available commands.
#
#   Local Dev  : docker-compose.dev.yml  (prefixed with dev-*)
#   Production : docker-compose.yml      (prefixed with prod-*)
# ==========================================================================

.DEFAULT_GOAL := help

DEV_COMPOSE  := docker compose -f docker-compose.dev.yml
PROD_COMPOSE := docker compose -f docker-compose.yml

# Optional args: e.g. `make dev-logs SERVICE=backend`
SERVICE ?=
ARGS    ?=

.PHONY: help env config \
	dev-up dev-up-d dev-down dev-restart dev-build dev-rebuild dev-ps \
	dev-logs dev-logs-backend dev-logs-frontend dev-logs-celery dev-logs-beat \
	dev-migrate dev-makemigrations dev-seed dev-shell dev-dbshell dev-bash \
	dev-test dev-check dev-reset-db dev-nuke \
	prod-up prod-down prod-restart prod-build prod-deploy prod-ps \
	prod-logs prod-logs-backend prod-logs-frontend prod-logs-celery prod-logs-beat prod-logs-media \
	prod-migrate prod-collectstatic prod-bootstrap prod-check prod-shell prod-dbshell prod-backup-db \
	lint-frontend typecheck-frontend build-frontend

# --------------------------------------------------------------------------
# Help & Setup
# --------------------------------------------------------------------------

help: ## Show this help message
	@awk 'BEGIN {FS = ":.*##"; printf "\n\033[1mEmailCamp Makefile\033[0m\n\nUsage:\n  make \033[36m<target>\033[0m\n"} \
		/^[a-zA-Z0-9_-]+:.*?##/ { printf "  \033[36m%-22s\033[0m %s\n", $$1, $$2 } \
		/^##@/ { printf "\n\033[1m%s\033[0m\n", substr($$0, 5) } ' $(MAKEFILE_LIST)
	@echo ""

##@ Setup & Validation
env: ## Create backend/.env from backend/.env.example if missing
	@if [ ! -f backend/.env ]; then \
		cp backend/.env.example backend/.env; \
		echo "Created backend/.env — update SECRET_KEY, SIGNING_KEY, and EMAIL_CONFIG_ENCRYPTION_KEY before running."; \
	else \
		echo "backend/.env already exists."; \
	fi

config: ## Validate both dev and prod Docker Compose configs
	$(DEV_COMPOSE) config >/dev/null
	$(PROD_COMPOSE) --env-file backend/.env.example config >/dev/null
	@echo "Both docker-compose.dev.yml and docker-compose.yml are valid."

##@ Local Development (docker-compose.dev.yml)
dev-up: ## Start local stack in foreground (builds if needed)
	$(DEV_COMPOSE) up --build

dev-up-d: ## Start local stack in background (detached)
	$(DEV_COMPOSE) up -d --build

dev-down: ## Stop and remove local containers
	$(DEV_COMPOSE) down

dev-restart: ## Restart local stack (or one service: SERVICE=backend)
	$(DEV_COMPOSE) restart $(SERVICE)

dev-build: ## Build local Docker images
	$(DEV_COMPOSE) build $(SERVICE)

dev-rebuild: ## Rebuild local Docker images without cache and start
	$(DEV_COMPOSE) build --no-cache $(SERVICE)
	$(DEV_COMPOSE) up -d

dev-ps: ## Show status of local containers
	$(DEV_COMPOSE) ps

dev-logs: ## Tail local logs (optionally SERVICE=backend)
	$(DEV_COMPOSE) logs -f --tail=100 $(SERVICE)

dev-logs-backend: ## Tail local backend logs
	$(DEV_COMPOSE) logs -f --tail=100 backend

dev-logs-frontend: ## Tail local frontend logs
	$(DEV_COMPOSE) logs -f --tail=100 frontend

dev-logs-celery: ## Tail local Celery worker logs
	$(DEV_COMPOSE) logs -f --tail=100 celery

dev-logs-beat: ## Tail local Celery Beat logs
	$(DEV_COMPOSE) logs -f --tail=100 celery-beat

dev-migrate: ## Run Django migrations in local backend container
	$(DEV_COMPOSE) exec backend python manage.py migrate --noinput

dev-makemigrations: ## Create Django migrations in local backend container
	$(DEV_COMPOSE) exec backend python manage.py makemigrations $(ARGS)

dev-seed: ## Seed test Platform Admin & Org Owner credentials locally
	$(DEV_COMPOSE) exec backend python manage.py seed_test_credentials $(ARGS)

dev-shell: ## Open Django shell in local backend container
	$(DEV_COMPOSE) exec backend python manage.py shell

dev-dbshell: ## Open psql shell in local database container
	$(DEV_COMPOSE) exec database sh -c 'psql -U "$$POSTGRES_USER" -d "$$POSTGRES_DB"'

dev-bash: ## Open bash shell in local backend container
	$(DEV_COMPOSE) exec backend bash

dev-test: ## Run backend pytest suite locally (uses host backend/.venv)
	cd backend && .venv/bin/pytest -q $(ARGS)

dev-check: ## Run Django system & migration drift checks in local backend container
	$(DEV_COMPOSE) exec backend python manage.py check
	$(DEV_COMPOSE) exec backend python manage.py makemigrations --check --dry-run

dev-reset-db: ## Wipe local Postgres volume, migrate, and re-seed test credentials
	@echo "WARNING: This destroys all local database data!"
	@read -p "Type 'yes' to continue: " confirm && [ "$$confirm" = "yes" ]
	$(DEV_COMPOSE) down -v
	$(DEV_COMPOSE) up -d database redis
	@echo "Waiting for database..."
	sleep 4
	$(DEV_COMPOSE) run --rm backend python manage.py migrate --noinput
	$(DEV_COMPOSE) run --rm backend python manage.py seed_test_credentials

dev-nuke: ## Stop local stack and remove volumes & orphan containers
	$(DEV_COMPOSE) down -v --remove-orphans

##@ Production (docker-compose.yml)
prod-up: ## Start production stack in background
	$(PROD_COMPOSE) up -d

prod-down: ## Stop and remove production containers
	$(PROD_COMPOSE) down

prod-restart: ## Restart production stack (or one service: SERVICE=backend)
	$(PROD_COMPOSE) restart $(SERVICE)

prod-build: ## Build production Docker images (optionally SERVICE=backend)
	$(PROD_COMPOSE) build $(SERVICE)

prod-deploy: ## Build, start/update production stack, and show status
	$(PROD_COMPOSE) build --no-cache backend frontend
	$(PROD_COMPOSE) up -d
	$(PROD_COMPOSE) ps

prod-ps: ## Show status of production containers
	$(PROD_COMPOSE) ps

prod-logs: ## Tail production logs (optionally SERVICE=backend)
	$(PROD_COMPOSE) logs -f --tail=100 $(SERVICE)

prod-logs-backend: ## Tail production backend logs
	$(PROD_COMPOSE) logs -f --tail=100 backend

prod-logs-frontend: ## Tail production frontend logs
	$(PROD_COMPOSE) logs -f --tail=100 frontend

prod-logs-celery: ## Tail production Celery worker logs
	$(PROD_COMPOSE) logs -f --tail=100 celery

prod-logs-beat: ## Tail production Celery Beat logs
	$(PROD_COMPOSE) logs -f --tail=100 celery-beat

prod-logs-media: ## Tail production media Nginx sidecar logs
	$(PROD_COMPOSE) logs -f --tail=100 media

prod-migrate: ## Run Django migrations in production backend container
	$(PROD_COMPOSE) exec backend python manage.py migrate --noinput

prod-collectstatic: ## Collect static files in production backend container
	$(PROD_COMPOSE) exec backend python manage.py collectstatic --noinput

prod-bootstrap: ## Run bootstrap_deployment (admin + platform admin + org) in prod
	$(PROD_COMPOSE) exec backend python manage.py bootstrap_deployment $(ARGS)

prod-check: ## Run Django --deploy checks in production backend container
	$(PROD_COMPOSE) exec backend python manage.py check --deploy

prod-shell: ## Open Django shell in production backend container
	$(PROD_COMPOSE) exec backend python manage.py shell

prod-dbshell: ## Open psql shell in production database container
	$(PROD_COMPOSE) exec database sh -c 'psql -U "$$POSTGRES_USER" -d "$$POSTGRES_DB"'

prod-backup-db: ## Dump production PostgreSQL database to backups/
	@mkdir -p backups
	$(PROD_COMPOSE) exec -T database sh -c 'pg_dump -U "$$POSTGRES_USER" "$$POSTGRES_DB"' | gzip > backups/ecmp-$$(date +%Y%m%d-%H%M%S).sql.gz
	@echo "Backup saved to backups/"

##@ Frontend Quality Checks (host)
lint-frontend: ## Run ESLint in frontend/
	cd frontend && npm run lint

typecheck-frontend: ## Run TypeScript type check in frontend/
	cd frontend && npx tsc --noEmit

build-frontend: ## Run Next.js production build in frontend/
	cd frontend && npm run build
