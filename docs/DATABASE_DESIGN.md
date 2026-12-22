# Database design

PostgreSQL, Prisma migrations. Three migrations: `init`, `appointment_no_overlap`, `service_slug`.

## Entities

| Table | Purpose | Notable rules |
| --- | --- | --- |
| `User` | staff accounts | unique email, soft delete, `roleId` |
| `Role` / `Permission` / `RolePermission` | RBAC | unique `Role.name`, unique `Permission.code`, unique pair |
| `Session` | server-side sessions | `tokenHash` unique, `expiresAt`, `revokedAt` |
| `Patient` | contact record | indexed `phoneNormalized` for de-duplication |
| `Service` | catalogue | unique `slug`, `durationMinutes`, soft archive (`deletedAt` + `isActive`) |
| `Appointment` | bookings | unique `reference`, snapshot columns, exclusion constraint |
| `AppointmentHistory` | change log | previous/next JSON, actor, reason |
| `WorkingHours` | one row per weekday | unique `dayOfWeek`, local `HH:mm` |
| `BreakPeriod` | daily breaks | indexed by weekday |
| `Holiday` | full-day closures | unique `date` |
| `ClosedPeriod` | temporary closures | indexed time range |
| `Notification` / `NotificationRead` | staff notifications | read state per user, unique pair |
| `TrackingIntegration` | pixels | unique `provider`, disabled by default |
| `AuditLog` | administrative actions | indexed `createdAt`, `entityType + entityId` |
| `ConsentRecord` | cookie consent | indexed `visitorId`, policy version |
| `Setting` | clinic settings | key/value JSON |

## Key decisions

**Snapshotting.** `Appointment` stores `serviceNameAr`, `serviceNameEn`, `serviceDurationMinutes` and
`servicePrice` at booking time. Editing or deactivating a service never rewrites history, and a
historical appointment still reads correctly even if the service is renamed or archived.

**Double booking.** `EXCLUDE USING gist (tstzrange("startsAt","endsAt",'[)') WITH &&) WHERE
("status" IN ('PENDING','CONFIRMED'))` with `btree_gist`. Cancelled, rejected, completed and
no-show rows fall outside the constraint, so a freed slot becomes bookable again.

**Time ordering.** `CHECK ("endsAt" > "startsAt")`.

**Deletion policy.** Services are archived, never deleted, because appointments reference them.
Staff accounts are soft-deleted and their sessions revoked. Patients are never hard-deleted while
they have history.

**De-duplication.** Patients are matched on normalised phone (digits with the Egyptian country code),
so a returning patient accumulates appointments on one record instead of creating duplicates.
