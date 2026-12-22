# Project audit

## What existed before the rebuild

A single Nuxt 4 application that did both rendering and data access: Nitro server routes talked to
Prisma directly, the admin area lived inside the same app, and there was no separate API. The public
design (v2 light: paper `#FFFCF5`, navy `#123A52`, ink `#0F2330`, yellow `#FCCE0C`, Cairo) was
already approved and had to be preserved exactly.

Kept from the old project: the design layer (`redesign.css`, the S2 component set, fonts, images,
videos), the Arabic and English copy, the eight services with their real names, durations and order,
and the clinic's contact details.

## What changed

| Area | Before | Now |
| --- | --- | --- |
| Backend | Nuxt server routes | Express + Zod + Prisma under `/api/v1` |
| Database access | inside Nuxt | only in `apps/api` |
| Auth | ad-hoc | server-side sessions, HttpOnly cookie, RBAC on every route |
| Booking | application-level checks | database exclusion constraint + availability engine |
| History | partial | snapshot columns + `AppointmentHistory` with actor and reason |
| Notifications | none | per-user notification centre with polling |
| Audit | none | `AuditLog` on every administrative action |
| Marketing | hardcoded pixels | database-driven integrations, consent-gated |
| Admin UI | mixed | new dashboard on the brand tokens |

## Risks and how they are handled

- **Losing the design.** The public pages reuse the original CSS and components rather than a
  re-creation, so spacing, typography and imagery are the approved ones.
- **Double bookings.** Enforced by PostgreSQL, not by application timing.
- **Historical integrity.** Service name, duration and price are snapshotted onto each appointment.
- **Patient privacy.** Pixels never receive names, phone numbers, emails or appointment details; they
  load only after marketing consent, and consent is stored per visitor.
- **Permissions.** Checked on the server; the owner account cannot be deleted or demoted and nobody
  can raise their own privileges.
