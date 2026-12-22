# Architecture

## Shape

```
apps/web   Nuxt 4 (SSR, Vue 3, TypeScript, Tailwind, i18n ar/en)   public site + admin dashboard
apps/api   Express 5 + TypeScript + Zod + Prisma                    REST API, all business logic
packages/shared  TypeScript types, Zod contracts, permission codes  no database, no secrets
```

PostgreSQL is reached only by `apps/api` through Prisma. Nuxt never talks to the database.

## Request path

```
browser ──▶ Nuxt (SSR) ──proxy /api/v1/**──▶ Express ──Prisma──▶ PostgreSQL
```

Nuxt proxies `/api/v1/**` to the API process (Nitro `routeRules.proxy`). That keeps the staff
session cookie same-origin, so no CORS credentials dance and no cookie on a second host. The proxy
forwards bytes; it contains no business logic. Server-side rendering calls the same API through the
same path, forwarding the incoming cookie header so the first paint of an admin page is already
authenticated.

## API layout (modular monolith)

```
src/
  config/env.ts          typed environment
  lib/                   prisma client, time zone maths, phone, references, audit, notifications, auth
  http/                  errors, response envelope, validation, async handler
  middleware/            auth + permissions, error handler, origin check
  modules/
    auth/                login, logout, me
    services/            catalogue CRUD + soft archive
    patients/            list, detail, history, phone de-duplication
    availability/        slot engine, working hours, breaks, holidays, closures, settings
    appointments/        booking, admin CRUD, status machine, history, calendar
    notifications/       per-user read state, unread count
    marketing/           tracking integrations
    audit/               audit log
    overview/            dashboard statistics
    public/              public services, availability, booking, site, tracking, consent
```

Every module has routes → service → Prisma. Route handlers validate with Zod and call a service;
business rules never live in a route handler.

## Booking concurrency

The database owns the guarantee. A PostgreSQL exclusion constraint
(`appointment_no_overlap`) rejects any two rows whose time ranges overlap while both are `PENDING`
or `CONFIRMED`. Application code checks availability first for a friendly error, but the constraint
is what makes two simultaneous requests for one slot impossible: one transaction commits, the other
fails and is returned as `409 SLOT_TAKEN`.

## Time

All instants are stored as `timestamptz` in UTC. The clinic timezone (`CLINIC_TIMEZONE`,
default `Africa/Cairo`) is applied when computing a day's opening window, working out the weekday,
and rendering times. Working hours, breaks and holidays are stored as clinic-local values.

## Auth and permissions

Server-side sessions: a random token in an HttpOnly, SameSite=Lax cookie; only its SHA-256 hash is
stored in `Session`, so a database leak cannot be replayed. `requirePermission(...)` guards every
admin route; hiding a button in the UI is cosmetic only.

## Frontend

The public pages reuse the original design assets and components (redesign.css, the S2 component
set, the fonts, images and videos, the Arabic and English copy). Structured copy blocks (service
list, contact details, facts) are read as plain data through `useCopy()` rather than through the
i18n compiler, because the compiler returns message objects for nested structures.

The admin dashboard is new, built on the same tokens, and English-only with an LTR layout.
