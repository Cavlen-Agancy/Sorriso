-- Concurrency-safe double-booking protection.
-- Any two appointments that overlap in time and are still live (PENDING or
-- CONFIRMED) cannot coexist. The database rejects the second one, so two
-- simultaneous requests for the same slot can never both succeed, regardless
-- of application-level races.
CREATE EXTENSION IF NOT EXISTS btree_gist;

ALTER TABLE "Appointment"
  ADD CONSTRAINT "appointment_no_overlap"
  EXCLUDE USING gist (tstzrange("startsAt", "endsAt", '[)') WITH &&)
  WHERE ("status" IN ('PENDING', 'CONFIRMED'));

-- An appointment must end after it starts.
ALTER TABLE "Appointment"
  ADD CONSTRAINT "appointment_time_order" CHECK ("endsAt" > "startsAt");
