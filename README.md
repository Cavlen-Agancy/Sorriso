# Sorriso Dental Clinics

Full-stack clinic management for Sorriso Dental Clinics (Sheikh Zayed, Giza): the public website
with online booking, and a staff dashboard for appointments, services, patients, working hours,
staff permissions, notifications, marketing integrations and audit logs.

## Stack

- **apps/web** — Nuxt 4, Vue 3, TypeScript, Tailwind, SSR, Arabic (RTL) and English
- **apps/api** — Express 5, TypeScript, Zod, Prisma, REST under `/api/v1`
- **PostgreSQL** — Prisma migrations
- **packages/shared** — shared types, Zod contracts and permission codes

## Quick start

```bash
docker compose up -d          # local Postgres
pnpm install
pnpm db:migrate               # create the schema
pnpm db:seed                  # permissions, roles, owner account, services, working hours
pnpm dev                      # api :4000, web :3000
```

Default owner account created by the seed: `owner@sorisoclinics.com` (set `SEED_OWNER_PASSWORD`
before seeding to choose the password). Change it after the first sign-in.

## Scripts

| Command | What it does |
| --- | --- |
| `pnpm dev` | run API and web together |
| `pnpm build` | production build of both apps |
| `pnpm test` | API test suite |
| `pnpm test:e2e` | Playwright end-to-end tests (needs the stack running) |
| `pnpm db:migrate` / `pnpm db:deploy` | Prisma migrate (dev / production) |
| `pnpm db:seed` | seed permissions, roles, owner, services, hours |

## Documentation

- [docs/PROJECT_AUDIT.md](docs/PROJECT_AUDIT.md) — what existed, what changed, risks
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — structure, request path, modules
- [docs/DATABASE_DESIGN.md](docs/DATABASE_DESIGN.md) — schema and the decisions behind it
- [docs/IMPLEMENTATION_PLAN.md](docs/IMPLEMENTATION_PLAN.md) — phases and verification status
- [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) — server layout, pipeline, first deploy
