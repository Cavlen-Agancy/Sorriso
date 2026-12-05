# Sorriso

Website and admin panel for Sorriso Dental Clinic: a public bilingual site (Arabic and English, with RTL) where patients browse services and book appointments online.
Staff manage bookings, services, schedules, banners, site settings and notifications from an admin panel.

## Stack

- Nuxt 4 (Vue 3, Nitro server), Node 22
- Tailwind CSS 3, Pinia, GSAP, Lenis
- `@nuxtjs/i18n`: English (default, LTR) and Arabic (RTL), no locale prefix in URLs
- Prisma 6 with PostgreSQL 16
- Firebase: Cloud Messaging (FCM) web push for admin notifications (optional, disabled when not configured)
- Docker, Docker Compose, GitHub Actions, GitHub Container Registry (GHCR)

Note: `stripe` is listed in `package.json`, but no application code imports it. The schema has no payment models: the `remove_money_and_commerce` migration dropped them.

## Requirements

- Node.js `>=22.18` and npm
- PostgreSQL 16 (or Docker, which provides it)

## Local setup

```bash
npm ci
```

1. **Environment.** Create a `.env` file in the repo root (it is git-ignored). See the variables below.
2. **Database.** Start Postgres, point `DATABASE_URL` at it, then apply migrations:
   ```bash
   npx prisma migrate deploy      # apply existing migrations
   # or, while changing the schema locally:
   npx prisma migrate dev
   ```
   To run only the database from the dev compose file (published on `127.0.0.1:5449`, requires `POSTGRES_PASSWORD`):
   ```bash
   docker compose up -d db
   ```
   Example `DATABASE_URL` for that database: `postgresql://sorriso:<POSTGRES_PASSWORD>@127.0.0.1:5449/sorriso?schema=public`
3. **Seed.** Creates the super admin and default site settings if none exist, plus (only when empty) starter dental services, opening hours (Sat-Thu 10:00-20:00, Friday closed) and one bookable STAFF user (`dentist@sorriso.invalid`, nobody knows its password: set one in the admin Users page). Everything is editable in the admin and re-running never overwrites it. Requires `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD` (at least 8 characters); there are no default credentials.
   ```bash
   npm run seed          # same as: npx prisma db seed
   npm run seed:admin    # admin user only
   ```
4. **Dev server** at http://localhost:3000:
   ```bash
   npm run dev
   ```

Other scripts: `npm run build`, `npm run preview`, `npm run generate`.

### Environment variables

Required at boot in production (the app refuses to start without them; in development it only warns):

| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string used by Prisma. |
| `NUXT_SESSION_PASSWORD` | Admin session secret, at least 32 characters. |
| `ENCRYPTION_KEY` | AES-256-GCM key for secrets stored in settings: 32 bytes as 64 hex characters. |
| `NUXT_PUBLIC_SITE_URL` | Canonical public site URL. Must start with `https://` in production. |

Optional:

| Variable | Description |
|---|---|
| `TRUST_PROXY` | Set to `true` when behind a trusted reverse proxy so `X-Forwarded-For` is used for client IPs. `NITRO_TRUST_PROXY=true` has the same effect. |
| `HEALTH_TOKEN` | Token that unlocks verbose output on `/api/health`. |
| `METRICS_TOKEN` | Token for `/api/metrics` (falls back to `HEALTH_TOKEN`). |
| `FIREBASE_PROJECT_ID` | Firebase project ID (server push, and served to the client by `/api/fcm-config`). |
| `FIREBASE_CLIENT_EMAIL` | Firebase service account email for server-side push. |
| `FIREBASE_PRIVATE_KEY` | Firebase service account private key (`\n` sequences are converted to newlines). |
| `NUXT_PUBLIC_FIREBASE_API_KEY` | Firebase web API key. |
| `NUXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | Firebase auth domain. |
| `NUXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | Firebase messaging sender ID. |
| `NUXT_PUBLIC_FIREBASE_APP_ID` | Firebase web app ID. |
| `NUXT_PUBLIC_FIREBASE_VAPID_KEY` | Firebase web push VAPID key. Push stays disabled until the web config is complete. |
| `META_CAPI_ALLOW_TEST_EVENTS` | Set to `true` to allow Meta Conversions API test events in production. |
| `NUXT_PUBLIC_LAUNCH_MODE` | `true` or `false`. Read by `nuxt.config.ts` at **build time**, so it cannot be changed at runtime. In Docker it is a build arg (default `false`). |
| `NUXT_STATIC_FRONTEND` | `true` builds a static SPA with no server (for example Cloudflare Pages). |
| `SEED_ADMIN_EMAIL` | Admin email used by the seed scripts. |
| `SEED_ADMIN_PASSWORD` | Admin password used by the seed scripts. |

Docker Compose variables (not read by the app itself):

| Variable | Description |
|---|---|
| `POSTGRES_PASSWORD` | Database password. Required by both compose files. |
| `POSTGRES_USER` | Dev compose only. Defaults to `sorriso`. |
| `POSTGRES_DB` | Dev compose only. Defaults to `sorriso`. |

`scripts/backup.sh` and `scripts/restore.sh` use their own variables (`BACKUP_ENCRYPTION_PASSPHRASE`, `BACKUP_DIR`, `RESTORE_CONFIRM`, and others); see `Docs/BACKUP-RESTORE.md`.

## Docker

The `Dockerfile` is multi-stage (deps, build, runner). The runner image is Node 22 Alpine, runs as a non-root user, listens on port 3000 and has a healthcheck on `/api/health`.

### Development: `docker-compose.yml`

Builds the image locally and starts three services: `db` (Postgres 16, published on `127.0.0.1:5449`), `migrate` (one-shot `prisma migrate deploy`) and `app` (port 3000). Reads `.env` and requires `POSTGRES_PASSWORD`. It joins an external Docker network named `proxy`, which must exist (`docker network create proxy`).

```bash
docker compose up --build
```

### Production: `docker-compose.prod.yml`

Uses a prebuilt image, never builds. The image is set with `SORRISO_IMAGE`; `pull_policy: never`, because `deploy.sh` pulls it first. Services: `sorriso_postgres` (database `sorriso_db`), `sorriso_migrate` (one-shot migration) and `sorriso_app`. Nothing is published to the host: the app exposes port 3000 on the `internal` and external `proxy` networks, where a reverse proxy reaches it as `sorriso_app:3000`. Secrets come from a server-side `.env` that is not in the repo.

## Deployment

Workflow: `.github/workflows/deploy.yml`, triggered on every push to `main` and manually.

1. **check**: `npm ci` and `prisma generate`.
2. **build**: builds the Docker image on GitHub and pushes it to GHCR as `ghcr.io/cavlen-agancy/sorriso:<commit sha>` and `:latest`. `NUXT_PUBLIC_LAUNCH_MODE` comes from the repository variable of the same name (default `false`).
3. **deploy**: runs only when the repository variable `SORRISO_DEPLOY_ENABLED` is `true`. It copies `docker-compose.prod.yml` and `deploy.sh` to `/opt/apps/projects/sorriso` on the Cavlen VPS over SSH, then runs `deploy.sh` with the exact image tag.

`deploy.sh` runs on the server and **never builds**. It pulls the image, backs up the database with `pg_dump` (skipped on the first deploy), runs migrations, recreates the app container, and waits for it to be healthy. If the new container is not healthy it rolls back to the previous image.

Required repository secrets for the deploy job: `SSH_HOST`, `SSH_USER`, `SSH_PRIVATE_KEY`, `SSH_KNOWN_HOSTS`. The server needs a `.env` next to `deploy.sh`, and the external `proxy` network (the script creates it if missing).

## Project structure

```
app/            Nuxt app: pages (public, booking, services, admin), components, composables, layouts, middleware
server/         Nitro server: api/ routes, middleware, plugins (env validation, booking sweeper), utils
shared/         Code shared by app and server (booking, permissions, marketing, legal, constants)
i18n/           i18n config and locales (en.json, ar.json)
prisma/         schema.prisma, migrations/, seed.mjs, seed-admin.mjs
public/         Static assets, including firebase-messaging-sw.js
scripts/        backup.sh, restore.sh and verify-*.mjs checks
tests/          Node test files
Docs/           Design, phase plans, QA and runbooks (for example BACKUP-RESTORE.md)
.github/        GitHub Actions workflow
Dockerfile, docker-compose.yml, docker-compose.prod.yml, deploy.sh
```

## Tests

Tests use the built-in Node test runner:

```bash
npm test
```

The `test` script lists six files in `tests/`, but `tests/booking-confirm.test.ts` does not exist in the repo, so `npm test` currently fails until that file is added or removed from the script. The other five files can be run directly, for example `node --test tests/booking-domain.test.ts`.

`scripts/verify-*.mjs` are standalone verification scripts.
