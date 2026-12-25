-- Removes only the test rows the client approved for deletion:
--   "Persistence Check", "Marwa Adel", and a name that is one letter repeated.
-- Everything else is left alone. Runs in one transaction.
\set ON_ERROR_STOP on

BEGIN;

-- The three patients seen in the report of 2026-12-25, by id, with their names
-- as a fallback so the match cannot drift onto a real record.
CREATE TEMP TABLE doomed_patient AS
SELECT id FROM "Patient"
WHERE id IN ('cmxz664o90000rs01tdvxm3v3', 'cmxzczi6v0000ln01moo3peq1', 'cmxzd843i000jqt019sivpiub')
   OR "fullName" IN ('Persistence Check', 'Marwa Adel', 'شسيشسي');

CREATE TEMP TABLE doomed_appointment AS
SELECT id FROM "Appointment" WHERE "patientId" IN (SELECT id FROM doomed_patient);

\echo '--- rows about to be removed'
SELECT 'patients' AS what, count(*)::text AS rows FROM doomed_patient
UNION ALL SELECT 'appointments', count(*)::text FROM doomed_appointment
UNION ALL SELECT 'appointment_history', count(*)::text FROM "AppointmentHistory"
  WHERE "appointmentId" IN (SELECT id FROM doomed_appointment)
UNION ALL SELECT 'notifications', count(*)::text FROM "Notification"
  WHERE "entityType" = 'Appointment' AND "entityId" IN (SELECT id FROM doomed_appointment);

DELETE FROM "Notification"
WHERE "entityType" = 'Appointment' AND "entityId" IN (SELECT id FROM doomed_appointment);

DELETE FROM "AppointmentHistory" WHERE "appointmentId" IN (SELECT id FROM doomed_appointment);
DELETE FROM "Appointment" WHERE id IN (SELECT id FROM doomed_appointment);
DELETE FROM "Patient" WHERE id IN (SELECT id FROM doomed_patient);

COMMIT;

\echo '--- state after the delete'
SELECT 'patients' AS what, count(*)::text AS value FROM "Patient"
UNION ALL SELECT 'appointments', count(*)::text FROM "Appointment"
UNION ALL SELECT 'appointment_history', count(*)::text FROM "AppointmentHistory"
UNION ALL SELECT 'orphan_appointments', count(*)::text FROM "Appointment" a
  WHERE NOT EXISTS (SELECT 1 FROM "Patient" p WHERE p.id = a."patientId")
UNION ALL SELECT 'orphan_history', count(*)::text FROM "AppointmentHistory" h
  WHERE NOT EXISTS (SELECT 1 FROM "Appointment" a WHERE a.id = h."appointmentId");
