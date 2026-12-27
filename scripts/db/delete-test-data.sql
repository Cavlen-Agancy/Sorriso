-- Removes exactly the rows the client approved on 2026-12-27:
--   appointments SR-JP9RJU (cancelled) and SR-U9XNZS (pending),
--   and their two test patients (phones 01000000000 and 01000000001).
-- Nothing else is touched. Runs in one transaction and prints global counts
-- before and after so the difference can be checked line by line.
\set ON_ERROR_STOP on

BEGIN;

CREATE TEMP TABLE doomed_appointment AS
SELECT id FROM "Appointment" WHERE reference IN ('SR-JP9RJU', 'SR-U9XNZS');

CREATE TEMP TABLE doomed_patient AS
SELECT id FROM "Patient"
WHERE phone IN ('01000000000', '01000000001')
  AND "fullName" IN ('اختبار الحجز الآلي', 'اختبار الإشعار الجديد');

-- Safety net: if either patient owns an appointment that is not one of the two
-- approved references, stop instead of deleting anything.
DO $$
DECLARE stray int;
BEGIN
  SELECT count(*) INTO stray
  FROM "Appointment" a
  WHERE a."patientId" IN (SELECT id FROM doomed_patient)
    AND a.id NOT IN (SELECT id FROM doomed_appointment);
  IF stray > 0 THEN
    RAISE EXCEPTION 'refusing: a doomed patient owns % appointment(s) outside the approved two', stray;
  END IF;
END $$;

\echo '--- global counts BEFORE'
SELECT 'patients' AS what, count(*)::text AS value FROM "Patient"
UNION ALL SELECT 'appointments', count(*)::text FROM "Appointment"
UNION ALL SELECT 'appointment_history', count(*)::text FROM "AppointmentHistory"
UNION ALL SELECT 'notifications', count(*)::text FROM "Notification"
UNION ALL SELECT 'services', count(*)::text FROM "Service"
ORDER BY 1;

\echo '--- rows about to be removed'
SELECT 'patients' AS what, count(*)::text AS rows FROM doomed_patient
UNION ALL SELECT 'appointments', count(*)::text FROM doomed_appointment
UNION ALL SELECT 'appointment_history', count(*)::text FROM "AppointmentHistory"
  WHERE "appointmentId" IN (SELECT id FROM doomed_appointment)
UNION ALL SELECT 'notifications', count(*)::text FROM "Notification"
  WHERE "entityType" = 'Appointment' AND "entityId" IN (SELECT id FROM doomed_appointment)
ORDER BY 1;

\echo '--- what is being removed (reference / patient / status)'
SELECT a.reference, p."fullName", p.phone, a.status
FROM "Appointment" a JOIN "Patient" p ON p.id = a."patientId"
WHERE a.id IN (SELECT id FROM doomed_appointment);

DELETE FROM "Notification"
WHERE "entityType" = 'Appointment' AND "entityId" IN (SELECT id FROM doomed_appointment);
DELETE FROM "AppointmentHistory" WHERE "appointmentId" IN (SELECT id FROM doomed_appointment);
DELETE FROM "Appointment" WHERE id IN (SELECT id FROM doomed_appointment);
DELETE FROM "Patient" WHERE id IN (SELECT id FROM doomed_patient);

\echo '--- global counts AFTER'
SELECT 'patients' AS what, count(*)::text AS value FROM "Patient"
UNION ALL SELECT 'appointments', count(*)::text FROM "Appointment"
UNION ALL SELECT 'appointment_history', count(*)::text FROM "AppointmentHistory"
UNION ALL SELECT 'notifications', count(*)::text FROM "Notification"
UNION ALL SELECT 'services', count(*)::text FROM "Service"
ORDER BY 1;

\echo '--- integrity: no orphans left behind'
SELECT 'orphan_appointments' AS what, count(*)::text AS value FROM "Appointment" a
  WHERE NOT EXISTS (SELECT 1 FROM "Patient" p WHERE p.id = a."patientId")
UNION ALL SELECT 'orphan_history', count(*)::text FROM "AppointmentHistory" h
  WHERE NOT EXISTS (SELECT 1 FROM "Appointment" a WHERE a.id = h."appointmentId");

COMMIT;
