import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import {
  availabilityMonthQuerySchema,
  availabilityQuerySchema,
  bookingCreateSchema,
  consentInputSchema,
} from '@sorriso/shared'
import { asyncHandler } from '../../http/async-handler.js'
import { created, ok } from '../../http/respond.js'
import { parseInput } from '../../http/validate.js'
import { listServices, getServiceByRef } from '../services/services.service.js'
import { getDayAvailability, getClinicSettings, getMonthAvailability } from '../availability/availability.service.js'
import { createPublicBooking } from '../appointments/appointments.service.js'
import { prisma } from '../../lib/prisma.js'
import { env } from '../../config/env.js'

export const publicRouter = Router()

const bookingLimiter = rateLimit({
  windowMs: 10 * 60_000,
  limit: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: { code: 'RATE_LIMITED', message: 'Too many booking attempts. Please try again shortly.' } },
})

publicRouter.get(
  '/services',
  asyncHandler(async (_req, res) => ok(res, { services: await listServices() })),
)

publicRouter.get(
  '/services/:id',
  asyncHandler(async (req, res) => ok(res, { service: await getServiceByRef(String(req.params.id)) })),
)

publicRouter.get(
  '/availability',
  asyncHandler(async (req, res) => {
    const query = parseInput(availabilityQuerySchema, req.query)
    return ok(res, await getDayAvailability(query.serviceId, query.date))
  }),
)

publicRouter.get(
  '/availability/month',
  asyncHandler(async (req, res) => {
    const query = parseInput(availabilityMonthQuerySchema, req.query)
    return ok(res, await getMonthAvailability(query.serviceId, query.month))
  }),
)

publicRouter.post(
  '/bookings',
  bookingLimiter,
  asyncHandler(async (req, res) => {
    const input = parseInput(bookingCreateSchema, req.body)
    const result = await createPublicBooking(input, {
      ip: req.ip,
      userAgent: req.get('user-agent') ?? undefined,
    })
    return created(res, result)
  }),
)

/** Clinic details the public site renders (no internal data). */
publicRouter.get(
  '/site',
  asyncHandler(async (_req, res) => {
    const settings = await getClinicSettings()
    return ok(res, {
      timezone: env.clinicTimezone,
      settings: {
        clinicPhone: settings.clinicPhone,
        clinicEmail: settings.clinicEmail,
        clinicAddressAr: settings.clinicAddressAr,
        clinicAddressEn: settings.clinicAddressEn,
        whatsappNumber: settings.whatsappNumber,
        maxAdvanceDays: settings.maxAdvanceDays,
      },
    })
  }),
)

/** Tracking IDs the site may load, and only after marketing consent. */
publicRouter.get(
  '/tracking',
  asyncHandler(async (_req, res) => {
    const rows = await prisma.trackingIntegration.findMany({ where: { isEnabled: true } })
    return ok(res, {
      integrations: rows
        .filter((row) => Boolean(row.trackingId))
        .map((row) => ({ provider: row.provider, trackingId: row.trackingId, settings: row.settings })),
    })
  }),
)

publicRouter.post(
  '/consent',
  asyncHandler(async (req, res) => {
    const input = parseInput(consentInputSchema, req.body)
    const visitorId = input.visitorId ?? `anon-${Date.now()}`
    const record = await prisma.consentRecord.create({
      data: {
        visitorId,
        essential: true,
        analytics: input.analytics,
        marketing: input.marketing,
        policyVersion: input.policyVersion,
        ip: req.ip,
        userAgent: req.get('user-agent')?.slice(0, 300) ?? null,
      },
    })
    return created(res, { id: record.id, visitorId, analytics: record.analytics, marketing: record.marketing })
  }),
)
