import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import { createHash } from 'node:crypto'
import {
  availabilityMonthQuerySchema,
  availabilityQuerySchema,
  bookingCreateSchema,
  consentInputSchema,
  trackingVerifySchema,
} from '@sorriso/shared'
import { asyncHandler } from '../../http/async-handler.js'
import { badRequest, notFound } from '../../http/errors.js'
import { writeAudit } from '../../lib/audit.js'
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
  asyncHandler(async (req, res) => {
    const rows = await prisma.trackingIntegration.findMany({ where: { isEnabled: true } })
    // A verification token from the dashboard turns on the test event.
    const token = typeof req.query.token === 'string' ? req.query.token : ''
    let test: { token: string; provider: string } | null = null
    if (token) {
      const row = await prisma.trackingVerification.findUnique({ where: { token } })
      if (row && !row.consumedAt && row.expiresAt > new Date()) {
        test = { token, provider: row.provider }
      }
    }
    return ok(res, {
      integrations: rows
        .filter((row) => Boolean(row.trackingId))
        .map((row) => ({ provider: row.provider, trackingId: row.trackingId, settings: row.settings })),
      test,
    })
  }),
)

/**
 * The public site reports that a pixel really loaded and sent an event. Only
 * this report can mark an integration connected; the dashboard cannot do it.
 */
publicRouter.post(
  '/tracking/verify',
  asyncHandler(async (req, res) => {
    const input = parseInput(trackingVerifySchema, req.body)
    const verification = await prisma.trackingVerification.findUnique({ where: { token: input.token } })
    if (!verification) throw notFound('Verification not found')
    if (verification.consumedAt) throw badRequest('This test already reported')
    if (verification.expiresAt < new Date()) throw badRequest('This test expired; start a new one')
    const integration = await prisma.trackingIntegration.findUnique({ where: { provider: verification.provider } })
    if (!integration?.trackingId) throw badRequest('Nothing configured to verify')
    const config = createHash('sha256')
      .update(`${integration.provider}:${integration.trackingId}`)
      .digest('hex')
      .slice(0, 32)
    const now = new Date()
    await prisma.$transaction([
      prisma.trackingVerification.update({
        where: { id: verification.id },
        data: { consumedAt: now, event: input.event, ip: req.ip },
      }),
      prisma.trackingIntegration.update({
        where: { id: integration.id },
        data: { verifiedAt: now, verifiedEvent: input.event, verifiedConfig: config },
      }),
    ])
    await writeAudit(prisma, {
      userId: null,
      action: 'TRACKING_VERIFIED',
      entityType: 'TrackingIntegration',
      entityId: integration.id,
      next: { provider: integration.provider, trackingId: integration.trackingId, event: input.event },
      ip: req.ip,
    })
    return ok(res, { provider: integration.provider, verifiedAt: now.toISOString(), event: input.event })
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
