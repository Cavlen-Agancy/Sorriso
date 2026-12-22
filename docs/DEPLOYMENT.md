# Deployment

## What runs where

On the shared VPS (`2.24.50.216`), in `/opt/apps/projects/sorriso`:

| Container | Image | Notes |
| --- | --- | --- |
| `sorriso_postgres` | postgres:16-alpine | volume `sorriso_pgdata` |
| `sorriso_api` | `ghcr.io/cavlen-agancy/sorriso-api:<sha>` | internal network only |
| `sorriso_web` | `ghcr.io/cavlen-agancy/sorriso-web:<sha>` | joins `proxy`, reached by Nginx Proxy Manager as `sorriso_web:3000` |

Files that live next to the stack: `docker-compose.prod.yml`, `deploy.sh`, and `.env` holding
`POSTGRES_PASSWORD` (and `PUBLIC_ORIGIN` if it differs).

## Pipeline

`.github/workflows/deploy.yml`, on every push to `main`:

1. builds both images and pushes them to GHCR tagged with the commit SHA and `latest`;
2. SSHes to the server with the existing repo secrets (`SSH_HOST`, `SSH_USER`, `SSH_PRIVATE_KEY`,
   `SSH_KNOWN_HOSTS`), copies the compose file and `deploy.sh`, then runs `deploy.sh`.

`deploy.sh` never builds on the server. It pulls the images, dumps the database to
`/opt/apps/backups/sorriso/` (keeping the last 14), runs `prisma migrate deploy`, recreates the two
containers, waits for their health checks and rolls back to the previous images if either stays
unhealthy.

Repository variable `PUBLIC_ORIGIN` supplies the public URL used for cookies and canonical links.

## First deploy on the existing server

The old application occupies `sorriso_app` and `sorriso_postgres`. The switch is:

1. `docker compose -f docker-compose.prod.yml up -d db` keeps using the existing `sorriso_pgdata`.
2. Point the Nginx Proxy Manager host for the domain at `sorriso_web:3000` instead of `sorriso_app:3000`.
3. Stop and remove the old `sorriso_app` container once the new one is healthy.

The database is emptied and rebuilt by migrations in one step: `prisma migrate deploy` creates the
schema from scratch on an empty database. Take the dump from `deploy.sh` first; it is the only way
back to the old data.

## Local development

```
docker compose up -d                 # postgres on 5432
pnpm install
pnpm db:migrate                      # prisma migrate dev
pnpm db:seed                         # permissions, roles, owner, services, hours
pnpm dev                             # api on 4000, web on 3000
pnpm test                            # API tests
pnpm test:e2e                        # Playwright, needs the stack running
```
