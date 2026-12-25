-- Read-only report of patients and appointments on the production database.
SELECT p.id, p."fullName", p.phone, p."createdAt", count(a.id) AS appointments
FROM "Patient" p
LEFT JOIN "Appointment" a ON a."patientId" = p.id
GROUP BY p.id
ORDER BY p."createdAt";

SELECT a.reference, p."fullName", p.phone, a.status, a."startsAt", a."createdAt"
FROM "Appointment" a
JOIN "Patient" p ON p.id = a."patientId"
ORDER BY a."createdAt";
