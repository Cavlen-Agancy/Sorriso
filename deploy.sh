#!/usr/bin/env bash
# Production deploy for Sorriso on the shared VPS.
# Images are built by GitHub Actions and pushed to GHCR; this script only pulls,
# backs up the database, migrates, recreates the containers and waits for health.
#
# Required env:  SORRISO_API_IMAGE, SORRISO_WEB_IMAGE (full image refs)
# Optional env:  GHCR_USER with the GHCR token on stdin, PUBLIC_ORIGIN
set -euo pipefail
cd "$(dirname "$0")"

: "${SORRISO_API_IMAGE:?SORRISO_API_IMAGE is required}"
: "${SORRISO_WEB_IMAGE:?SORRISO_WEB_IMAGE is required}"
export SORRISO_API_IMAGE SORRISO_WEB_IMAGE

COMPOSE_FILE="docker-compose.prod.yml"
API_CONTAINER="sorriso_api"
WEB_CONTAINER="sorriso_app"
DB_CONTAINER="sorriso_postgres"
BACKUP_DIR="${BACKUP_DIR:-/opt/apps/backups/sorriso}"
LOCK="/var/lock/sorriso-deploy.lock"

exec 9>"$LOCK"
flock 9

step() { echo -e "\n==> $1"; }
compose() { docker compose -f "$COMPOSE_FILE" "$@"; }

[ -f .env ] || { echo "Missing .env next to deploy.sh (POSTGRES_PASSWORD lives there). Aborting."; exit 1; }

PREV_API_IMAGE="$(docker inspect -f '{{.Config.Image}}' "$API_CONTAINER" 2>/dev/null || true)"
PREV_WEB_IMAGE="$(docker inspect -f '{{.Config.Image}}' "$WEB_CONTAINER" 2>/dev/null || true)"

if [ -n "${GHCR_USER:-}" ] && [ ! -t 0 ]; then
  step "log in to ghcr.io"
  docker login ghcr.io -u "$GHCR_USER" --password-stdin
  trap 'docker logout ghcr.io >/dev/null 2>&1 || true' EXIT
fi

step "pull images (no build on the server)"
docker pull "$SORRISO_API_IMAGE"
docker pull "$SORRISO_WEB_IMAGE"

step "ensure external network 'proxy' exists"
docker network inspect proxy >/dev/null 2>&1 || docker network create proxy

step "start database"
compose up -d db
for _ in $(seq 1 60); do
  [ "$(docker inspect -f '{{.State.Health.Status}}' "$DB_CONTAINER" 2>/dev/null || true)" = "healthy" ] && break
  sleep 2
done

if [ -n "$PREV_API_IMAGE" ]; then
  step "database backup before migrations (pg_dump)"
  mkdir -p "$BACKUP_DIR"
  BACKUP_FILE="$BACKUP_DIR/sorriso-$(date +%Y%m%d-%H%M%S).dump"
  if ! docker exec "$DB_CONTAINER" pg_dump -U sorriso -d sorriso_db -Fc > "$BACKUP_FILE" || [ ! -s "$BACKUP_FILE" ]; then
    rm -f "$BACKUP_FILE"
    echo "Backup FAILED. Aborting before any migration; the running app is untouched."
    exit 1
  fi
  echo "Backup saved: $BACKUP_FILE ($(du -h "$BACKUP_FILE" | cut -f1))"
  ls -1t "$BACKUP_DIR"/sorriso-*.dump 2>/dev/null | tail -n +15 | xargs -r rm -f
else
  echo "First deploy (no running API): skipping backup, database is new."
fi

# The schema is evolved by migrations only. Wiping it is a deliberate act, not
# something a routine deploy may do: the clinic's appointments live here.
if [ "${SORRISO_DB_BOOTSTRAP:-0}" = "1" ]; then
  step "bootstrap: emptying the database (explicit SORRISO_DB_BOOTSTRAP=1)"
  docker exec "$DB_CONTAINER" psql -U sorriso -d sorriso_db -v ON_ERROR_STOP=1 \
    -c 'DROP SCHEMA public CASCADE;' -c 'CREATE SCHEMA public;' \
    -c 'GRANT ALL ON SCHEMA public TO sorriso;' || {
    echo "Could not reset the schema. Nothing else was changed."
    exit 1
  }
else
  step "keeping existing data (migrations only; set SORRISO_DB_BOOTSTRAP=1 for a deliberate empty bootstrap)"
fi

step "apply migrations"
compose run --rm --no-deps -T api npx prisma migrate deploy || {
  echo "Migration FAILED. The previous version is still running."
  exit 1
}

step "seed (roles, permissions, settings, working hours, owner) — services are never touched here"
compose run --rm --no-deps -T -e SEED_OWNER_PASSWORD="${SEED_OWNER_PASSWORD:-}" \
  -e SEED_OWNER_EMAIL="${SEED_OWNER_EMAIL:-owner@sorisoclinics.com}" \
  api node prisma/seed.mjs || {
  echo "Seed FAILED. The database is not populated."
  exit 1
}

step "recreate api and web"
# The previous version of the site ran in a container with the same name
# (sorriso_app) but was created by an older compose file, so compose refuses to
# take the name over. Remove it explicitly; it is being replaced right now.
docker rm -f sorriso_app >/dev/null 2>&1 || true
compose up -d --remove-orphans --no-deps api web

step "wait for health"
for container in "$API_CONTAINER" "$WEB_CONTAINER"; do
  for _ in $(seq 1 60); do
    status="$(docker inspect -f '{{.State.Health.Status}}' "$container" 2>/dev/null || echo unknown)"
    [ "$status" = "healthy" ] && break
    sleep 2
  done
  if [ "$(docker inspect -f '{{.State.Health.Status}}' "$container" 2>/dev/null || echo unknown)" != "healthy" ]; then
    echo "$container did not become healthy. Rolling back."
    [ -n "$PREV_API_IMAGE" ] && docker tag "$PREV_API_IMAGE" "$SORRISO_API_IMAGE" && compose up -d --no-deps api
    [ -n "$PREV_WEB_IMAGE" ] && docker tag "$PREV_WEB_IMAGE" "$SORRISO_WEB_IMAGE" && compose up -d --no-deps web
    exit 1
  fi
done

step "prune old Sorriso images (keep only the two running images)"
echo "disk before:"; df -h / | tail -1
KEEP_IMAGES="$(docker inspect -f '{{.Image}}' "$API_CONTAINER" 2>/dev/null) $(docker inspect -f '{{.Image}}' "$WEB_CONTAINER" 2>/dev/null)"
SORRISO_REF='^ghcr\.io/cavlen-agancy/sorriso-(api|web):'
echo "sorriso image tags before: $(docker images --format '{{.Repository}}:{{.Tag}}' | grep -cE "$SORRISO_REF")"
# Only the two repositories above are ever considered; every other project's
# images on this shared host are left alone.
docker images --no-trunc --format '{{.Repository}}:{{.Tag}} {{.ID}}' | grep -E "$SORRISO_REF" | while read -r ref id; do
  case " $KEEP_IMAGES " in
    *" $id "*) echo "keep   $ref" ;;
    *) if docker rmi "$ref" >/dev/null 2>&1; then echo "remove $ref"; else echo "keep   $ref (in use by another image)"; fi ;;
  esac
done
echo "sorriso image tags after: $(docker images --format '{{.Repository}}:{{.Tag}}' | grep -cE "$SORRISO_REF")"
echo "disk after:"; df -h / | tail -1

step "api origin config"
compose exec -T api printenv | grep -E '^(PUBLIC_ORIGIN|WEB_ORIGIN|NODE_ENV)=' || true

echo "Deploy OK: api and web are healthy."
