import { z } from 'zod'
import { APPOINTMENT_STATUSES, TRACKING_PROVIDERS } from './domain.js'
import { PERMISSIONS } from './permissions.js'

const trimmed = (min: number, max: number) => z.string().trim().min(min).max(max)

export const phoneSchema = z
  .string()
  .trim()
  .min(7)
  .max(20)
  .regex(/^[+0-9()\s-]+$/, 'Phone number contains invalid characters')

export const isoDateTime = z.string().datetime({ offset: true })

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
})

/* ---------------------------------- auth --------------------------------- */

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(8).max(200),
})

/* -------------------------------- services ------------------------------- */

export const serviceInputSchema = z.object({
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, numbers and dashes')
    .min(2)
    .max(60)
    .optional(),
  nameAr: trimmed(1, 120),
  nameEn: trimmed(1, 120),
  descriptionAr: z.string().trim().max(2000).optional().nullable(),
  descriptionEn: z.string().trim().max(2000).optional().nullable(),
  durationMinutes: z.coerce.number().int().min(5).max(480),
  price: z.coerce.number().min(0).max(1000000).optional().nullable(),
  imageUrl: z.string().trim().max(500).optional().nullable(),
  isActive: z.boolean().default(true),
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
})

export const serviceUpdateSchema = serviceInputSchema.partial()

/* --------------------------------- booking ------------------------------- */

export const bookingCreateSchema = z.object({
  serviceId: z.string().min(1),
  startsAt: isoDateTime,
  fullName: trimmed(2, 120),
  phone: phoneSchema,
  email: z.string().trim().toLowerCase().email().optional().or(z.literal('')).nullable(),
  notes: z.string().trim().max(1000).optional().nullable(),
  locale: z.enum(['ar', 'en']).default('ar'),
  marketingConsent: z.boolean().optional().default(false),
})

export const availabilityQuerySchema = z.object({
  serviceId: z.string().min(1),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
})

export const availabilityMonthQuerySchema = z.object({
  serviceId: z.string().min(1),
  month: z.string().regex(/^\d{4}-\d{2}$/),
})

/* ------------------------------- appointments ---------------------------- */

export const appointmentListQuerySchema = paginationSchema.extend({
  q: z.string().trim().max(120).optional(),
  status: z.enum(APPOINTMENT_STATUSES).optional(),
  serviceId: z.string().optional(),
  from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  sort: z.enum(['startsAt', '-startsAt', 'createdAt', '-createdAt']).default('-startsAt'),
})

export const appointmentUpdateSchema = z.object({
  startsAt: isoDateTime.optional(),
  serviceId: z.string().min(1).optional(),
  internalNotes: z.string().trim().max(4000).optional().nullable(),
  staffId: z.string().min(1).optional().nullable(),
  reason: z.string().trim().max(500).optional(),
})

export const appointmentStatusSchema = z.object({
  status: z.enum(APPOINTMENT_STATUSES),
  reason: z.string().trim().max(500).optional(),
})

export const appointmentCreateAdminSchema = z.object({
  patientId: z.string().optional(),
  patient: z
    .object({ fullName: trimmed(2, 120), phone: phoneSchema, email: z.string().email().optional().nullable() })
    .optional(),
  serviceId: z.string().min(1),
  startsAt: isoDateTime,
  status: z.enum(APPOINTMENT_STATUSES).default('CONFIRMED'),
  internalNotes: z.string().trim().max(4000).optional().nullable(),
})

/* ------------------------------ availability ----------------------------- */

const timeOfDay = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Expected HH:mm')

export const workingHoursInputSchema = z.object({
  dayOfWeek: z.coerce.number().int().min(0).max(6),
  isOpen: z.boolean(),
  openTime: timeOfDay,
  closeTime: timeOfDay,
})

export const breakPeriodInputSchema = z.object({
  dayOfWeek: z.coerce.number().int().min(0).max(6),
  startTime: timeOfDay,
  endTime: timeOfDay,
  label: z.string().trim().max(120).optional().nullable(),
})

export const holidayInputSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  nameAr: trimmed(1, 120),
  nameEn: trimmed(1, 120),
})

export const closedPeriodInputSchema = z.object({
  startsAt: isoDateTime,
  endsAt: isoDateTime,
  reason: z.string().trim().max(300).optional().nullable(),
})

export const settingsInputSchema = z.object({
  slotStepMinutes: z.coerce.number().int().min(5).max(120).optional(),
  minLeadMinutes: z.coerce.number().int().min(0).max(10080).optional(),
  maxAdvanceDays: z.coerce.number().int().min(1).max(365).optional(),
  clinicPhone: z.string().trim().max(40).optional(),
  clinicEmail: z.string().trim().max(120).optional(),
  clinicAddressAr: z.string().trim().max(300).optional(),
  clinicAddressEn: z.string().trim().max(300).optional(),
  whatsappNumber: z.string().trim().max(40).optional(),
})

/* ---------------------------------- staff -------------------------------- */

export const staffCreateSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  fullName: trimmed(2, 120),
  password: z.string().min(10).max(200),
  roleId: z.string().min(1),
  isActive: z.boolean().default(true),
})

export const staffUpdateSchema = z.object({
  email: z.string().trim().toLowerCase().email().optional(),
  fullName: trimmed(2, 120).optional(),
  password: z.string().min(10).max(200).optional(),
  roleId: z.string().min(1).optional(),
  isActive: z.boolean().optional(),
})

export const roleInputSchema = z.object({
  name: trimmed(2, 60),
  description: z.string().trim().max(300).optional().nullable(),
  permissions: z.array(z.enum(PERMISSIONS)).min(1),
})

export const patientUpdateSchema = z.object({
  fullName: trimmed(2, 120).optional(),
  phone: phoneSchema.optional(),
  email: z.string().trim().toLowerCase().email().optional().nullable().or(z.literal('')),
  notes: z.string().trim().max(4000).optional().nullable(),
})

/* -------------------------------- marketing ------------------------------ */

export const trackingUpdateSchema = z.object({
  provider: z.enum(TRACKING_PROVIDERS),
  trackingId: z.string().trim().max(120).optional().nullable(),
  isEnabled: z.boolean(),
  settings: z.record(z.string(), z.unknown()).optional().nullable(),
})

export const trackingVerifySchema = z.object({
  token: z.string().trim().min(10).max(120),
  event: z.string().trim().min(2).max(60),
})

export const consentInputSchema = z.object({
  visitorId: z.string().trim().min(8).max(64).optional(),
  essential: z.boolean().default(true),
  analytics: z.boolean(),
  marketing: z.boolean(),
  policyVersion: z.string().trim().min(1).max(20).default('1'),
})

/* -------------------------------- audit logs ----------------------------- */

export const auditLogQuerySchema = paginationSchema.extend({
  action: z.string().trim().max(80).optional(),
  entityType: z.string().trim().max(60).optional(),
  userId: z.string().optional(),
  from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
})

export type LoginInput = z.infer<typeof loginSchema>
export type ServiceInput = z.infer<typeof serviceInputSchema>
export type BookingCreateInput = z.infer<typeof bookingCreateSchema>
export type AppointmentListQuery = z.infer<typeof appointmentListQuerySchema>
export type AppointmentUpdateInput = z.infer<typeof appointmentUpdateSchema>
export type StaffCreateInput = z.infer<typeof staffCreateSchema>
export type RoleInput = z.infer<typeof roleInputSchema>
export type TrackingUpdateInput = z.infer<typeof trackingUpdateSchema>
export type ConsentInput = z.infer<typeof consentInputSchema>
