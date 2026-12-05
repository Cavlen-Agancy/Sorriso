#!/usr/bin/env bash
# Production deploy for Sorriso on the shared VPS.
# The image is built by GitHub Actions and pushed to GHCR. This script NEVER
# builds: it pulls the given image, backs up the DB, migrates, recreates the
# app and waits for health. If the new app is not healthy it rolls back to the
# image that was running before.
#
# Required env:  SORRISO_IMAGE  full image ref, e.g. ghcr.io/cavlen-agancy/sorriso:<sha>
# Optional env:  GHCR_USER      with the GHCR token on stdin, logs in before pull
set -euo pipefail
cd "$(dirname "$0")"

: "${SORRISO_IMAGE:?SORRISO_IMAGE is required (ghcr.io/cavlen-agancy/sorriso:<tag>)}"
export SORRISO_IMAGE

COMPOSE_FILE="docker-compose.prod.yml"
APP_CONTAINER="sorriso_app"
MIGRATE_CONTAINER="sorriso_migrate"
DB_CONTAINER="sorriso_postgres"
LOCK="/var/lock/sorriso-deploy.lock"
WAIT_SECONDS=150
LOGS_LINES=40

exec 9>"$LOCK"
flock 9

step() { echo -e "\n==> $1"; }
compose() { docker compose -f "$COMPOSE_FILE" "$@"; }

[ -f .env ] || { echo "Missing .env next to deploy.sh (secrets live only on the server). Aborting."; exit 1; }

PREV_IMAGE="$(docker inspect -f '{{.Config.Image}}' "$APP_CONTAINER" 2>/dev/null || true)"

if [ -n "${GHCR_USER:-}" ] && [ ! -t 0 ]; then
  step "log in to ghcr.io"
  docker login ghcr.io -u "$GHCR_USER" --password-stdin
  trap 'docker logout ghcr.io >/dev/null 2>&1 || true' EXIT
fi

step "pull $SORRISO_IMAGE (no build on the server)"
docker pull "$SORRISO_IMAGE"

step "ensure external network 'proxy' exists"
docker network inspect proxy >/dev/null 2>&1 || docker network create proxy

step "start database"
compose up -d db
for _ in $(seq 1 60); do
  [ "$(docker inspect -f '{{.State.Health.Status}}' "$DB_CONTAINER" 2>/dev/null || true)" = "healthy" ] && break
  sleep 2
done

if [ -n "$PREV_IMAGE" ]; then
  step "database backup before migrations (pg_dump)"
  BACKUP_DIR="${BACKUP_DIR:-/opt/apps/backups/sorriso}"
  mkdir -p "$BACKUP_DIR"
  BACKUP_FILE="$BACKUP_DIR/sorriso-$(date +%Y%m%d-%H%M%S).dump"
  if ! docker exec "$DB_CONTAINER" pg_dump -U sorriso -d sorriso_db -Fc > "$BACKUP_FILE" || [ ! -s "$BACKUP_FILE" ]; then
    rm -f "$BACKUP_FILE"
    echo "Backup FAILED. Aborting before any migration; the app is untouched."
    exit 1
  fi
  echo "Backup saved: $BACKUP_FILE ($(du -h "$BACKUP_FILE" | cut -f1))"
  ls -1t "$BACKUP_DIR"/sorriso-*.dump 2>/dev/null | tail -n +15 | xargs -r rm -f
else
  echo "First deploy (no running app): skipping backup, database is new."
fi

step "apply migrations (one-shot migrate service)"
docker rm -f "$MIGRATE_CONTAINER" >/dev/null 2>&1 || true
compose up -d migrate
MIGRATE_RC="$(docker wait "$MIGRATE_CONTAINER" 2>/dev/null || echo 1)"
if [ "$MIGRATE_RC" != "0" ]; then
  echo "Migration FAILED (exit code $MIGRATE_RC). Last logs:"
  docker logs --tail="$LOGS_LINES" "$MIGRATE_CONTAINER" 2>/dev/null || true
  echo "App was NOT recreated; the previous version (if any) is still running."
  exit 1
fi

wait_healthy() {
  local i status
  for i in $(seq 1 "$WAIT_SECONDS"); do
    status="$(docker inspect -f '{{if .State.Health}}{{.State.Health.Status}}{{else}}no-health{{end}}' "$APP_CONTAINER" 2>/dev/null || echo missing)"
    [ "$status" = "healthy" ] && return 0
    sleep 1
  done
  STATUS="$status"
  return 1
}

step "recreate app container ($APP_CONTAINER) on $SORRISO_IMAGE"
compose up -d --force-recreate app

step "wait up to ${WAIT_SECONDS}s for $APP_CONTAINER to become healthy"
STATUS=""
if wait_healthy; then
  step "prune dangling images (dangling only)"
  docker image prune -f
  step "prune old Sorriso images (keep current + previous for rollback)"
  KEEP="$SORRISO_IMAGE $PREV_IMAGE"
  docker images --no-trunc --format '{{.Repository}}:{{.Tag}}' | grep -i '^ghcr.io/cavlen-agancy/sorriso:' | while read -r img; do
    case " $KEEP " in *" $img "*) continue;; esac
    docker rmi "$img" >/dev/null 2>&1 && echo "removed $img" || true
  done
  df -h / | tail -1
  compose logs --tail="$LOGS_LINES" app
  echo "Deploy OK: migration completed, $APP_CONTAINER is healthy on $SORRISO_IMAGE."
  exit 0
fi

echo "FAILED: $APP_CONTAINER not healthy within ${WAIT_SECONDS}s (last status: ${STATUS:-unknown})."
compose logs --tail="$LOGS_LINES" app || true

if [ -n "$PREV_IMAGE" ] && [ "$PREV_IMAGE" != "$SORRISO_IMAGE" ] && docker image inspect "$PREV_IMAGE" >/dev/null 2>&1; then
  step "ROLLBACK to $PREV_IMAGE"
  SORRISO_IMAGE="$PREV_IMAGE" compose up -d --force-recreate app
  if SORRISO_IMAGE="$PREV_IMAGE" wait_healthy; then
    echo "Rolled back: $APP_CONTAINER is healthy on $PREV_IMAGE. Deploy of $SORRISO_IMAGE FAILED."
  else
    echo "Rollback image also not healthy. Manual action needed."
  fi
else
  echo "No previous image available to roll back to."
fi
exit 1
