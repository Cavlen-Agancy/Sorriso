# Implementation plan and status

| Phase | Scope | Status |
| --- | --- | --- |
| 0 | Audit and planning | done (this folder) |
| 1 | Monorepo foundation (pnpm workspaces, TS, env, compose) | done |
| 2 | Database and backend foundation (schema, migrations, errors, validation) | done |
| 3 | Authentication and permissions (sessions, RBAC, custom roles) | done |
| 4 | Public website integration (dynamic services, booking, availability, protection) | done |
| 5 | Appointment management (CRUD, statuses, history, reschedule, service change) | done |
| 6 | Admin dashboard (overview, calendar, appointments, services, patients, hours, staff) | done |
| 7 | Notifications and audit logs | done |
| 8 | Marketing and consent | done |
| 9 | Integration and production readiness (tests, deploy workflow, docs) | in progress |

## Verification

- 47 API tests: time zones, slot maths, concurrency race, booking validation, appointment lifecycle,
  permissions, staff protections, notifications, audit, marketing.
- 2 Playwright end-to-end tests: the full public booking → admin confirm → reschedule → cancel flow,
  and the double-booking guard.
- Manual browser pass over every public and admin page at desktop and mobile widths.

## Not yet done

- Deploying to the server (waiting for explicit approval).
- Email/SMS notifications to patients (not requested; the spec keeps contact manual).
