import { createHash, randomBytes } from 'node:crypto'
import { Router } from 'express'
import { TRACKING_PROVIDERS, trackingUpdateSchema } from '@sorriso/shared'
import { asyncHandler } from '../../http/async-handler.js'
import { ok } from '../../http/respond.js'
import { parseInput } from '../../http/validate.js'
import { requirePermission } from '../../middleware/auth.js'
import { prisma } from '../../lib/prisma.js'
import { writeAudit } from '../../lib/audit.js'
import { badRequest, notFound } from '../../http/errors.js'

export const marketingRouter = Router()

/** The event mapping the site follows. Kept here so the dashboard shows the truth. */
export const TRACKING_EVENTS = [
  { event: 'PageView', when: 'Every page, once per page view' },
  { event: 'ViewService', when: 'A service page is opened' },
  { event: 'BookingStarted', when: 'The booking form is opened' },
  { event: 'BookingSubmitted', when: 'A booking request is accepted' },
] as const

const ID_FORMATS: Record<string, RegExp> = {
  META_PIXEL: /^\d{10,20}$/,
  TIKTOK_PIXEL: /^[A-Z0-9]{15,30}$/i,
  GA4: /^G-[A-Z0-9]{6,15}$/i,
  GOOGLE_ADS: /^AW-\d{6,15}$/i,
}

/** A configuration is only "connected" while the exact ID that was tested is still saved. */
function fingerprint(provider: string, trackingId: string | null): string | null {
  if (!trackingId) return null
  return createHash('sha256').update(`${provider}:${trackingId}`).digest('hex').slice(0, 32)
}

function statusOf(row: { provider: string; trackingId: string | null; isEnabled: boolean; verifiedAt: Date | null; verifiedConfig: string | null }) {
  const configured = Boolean(row.isEnabled && row.trackingId)
  const verified = Boolean(configured && row.verifiedAt && row.verifiedConfig === fingerprint(row.provider, row.trackingId))
  if (!configured) return 'unconfigured' as const
  return verified ? ('connected' as const) : ('configured_unverified' as const)
}

function serialise(row: { provider: string; trackingId: string | null; isEnabled: boolean; settings: unknown; updatedAt: Date; verifiedAt: Date | null; verifiedEvent: string | null; verifiedConfig: string | null; verifyRequestedAt: Date | null }) {
  return {
    provider: row.provider,
    trackingId: row.trackingId,
    isEnabled: row.isEnabled,
    settings: row.settings,
    updatedAt: row.updatedAt.toISOString(),
    status: statusOf(row),
    formatValid: row.trackingId ? Boolean(ID_FORMATS[row.provider]?.test(row.trackingId)) : null,
    verifiedAt: row.verifiedAt?.toISOString() ?? null,
    verifiedEvent: row.verifiedEvent,
    verifyRequestedAt: row.verifyRequestedAt?.toISOString() ?? null,
  }
}

marketingRouter.get(
  '/integrations',
  requirePermission('MANAGE_MARKETING'),
  asyncHandler(async (_req, res) => {
    const rows = await prisma.trackingIntegration.findMany()
    const byProvider = new Map(rows.map((row) => [row.provider, row]))
    const integrations = TRACKING_PROVIDERS.map((provider) => {
      const row = byProvider.get(provider)
      if (!row) {
        return {
          provider,
          trackingId: null,
          isEnabled: false,
          settings: null,
          updatedAt: null,
          status: 'unconfigured' as const,
          formatValid: null,
          verifiedAt: null,
          verifiedEvent: null,
          verifyRequestedAt: null,
        }
      }
      return serialise(row)
    })
    return ok(res, { integrations, events: TRACKING_EVENTS })
  }),
)

marketingRouter.put(
  '/integrations',
  requirePermission('MANAGE_MARKETING'),
  asyncHandler(async (req, res) => {
    const input = parseInput(trackingUpdateSchema, req.body)
    if (input.isEnabled && !input.trackingId) {
      throw badRequest('A tracking ID is required to enable an integration')
    }
    const before = await prisma.trackingIntegration.findUnique({ where: { provider: input.provider } })
    const changed =
      !before ||
      before.trackingId !== (input.trackingId ?? null) ||
      before.isEnabled !== input.isEnabled
    const row = await prisma.trackingIntegration.upsert({
      where: { provider: input.provider },
      create: {
        provider: input.provider,
        trackingId: input.trackingId ?? null,
        isEnabled: input.isEnabled,
        settings: (input.settings ?? undefined) as never,
      },
      update: {
        trackingId: input.trackingId ?? null,
        isEnabled: input.isEnabled,
        settings: (input.settings ?? undefined) as never,
        // A changed configuration is unverified until a new test event arrives.
        ...(changed ? { verifiedAt: null, verifiedEvent: null, verifiedConfig: null } : {}),
      },
    })
    await writeAudit(prisma, {
      userId: req.user!.id,
      action: 'TRACKING_UPDATED',
      entityType: 'TrackingIntegration',
      entityId: row.id,
      previous: before ? { trackingId: before.trackingId, isEnabled: before.isEnabled } : null,
      next: { provider: row.provider, trackingId: row.trackingId, isEnabled: row.isEnabled },
      ip: req.ip,
    })
    return ok(res, { integration: serialise(row) })
  }),
)

/**
 * Starts a real verification: the dashboard opens the returned URL, the public
 * site loads the pixel, sends a test event and reports back. Nothing is marked
 * connected from here.
 */
marketingRouter.post(
  '/integrations/:provider/test',
  requirePermission('MANAGE_MARKETING'),
  asyncHandler(async (req, res) => {
    const provider = String(req.params.provider)
    const row = await prisma.trackingIntegration.findUnique({ where: { provider: provider as never } })
    if (!row || !row.trackingId) throw badRequest('Save a tracking ID first')
    if (!row.isEnabled) throw badRequest('Enable the integration first')
    const token = randomBytes(24).toString('base64url')
    const expiresAt = new Date(Date.now() + 30 * 60_000)
    await prisma.trackingVerification.create({
      data: { provider: row.provider, token, expiresAt, ip: req.ip, userAgent: req.headers['user-agent'] ?? null },
    })
    await prisma.trackingIntegration.update({ where: { id: row.id }, data: { verifyRequestedAt: new Date() } })
    await writeAudit(prisma, {
      userId: req.user!.id,
      action: 'TRACKING_TEST_STARTED',
      entityType: 'TrackingIntegration',
      entityId: row.id,
      next: { provider: row.provider, trackingId: row.trackingId },
      ip: req.ip,
    })
    const site = process.env.PUBLIC_SITE_URL ?? 'https://sorriso.2.24.50.216.sslip.io'
    return ok(res, {
      token,
      expiresAt: expiresAt.toISOString(),
      // A non-root page: the language redirect on / would drop the query string.
      url: `${site}/booking?tracking_test=${encodeURIComponent(token)}&provider=${encodeURIComponent(provider)}`,
      note: 'Open this URL, accept marketing cookies if asked, and keep the page open for a few seconds.',
    })
  }),
)

/** Audit history for one integration, newest first. */
marketingRouter.get(
  '/integrations/:provider/history',
  requirePermission('MANAGE_MARKETING'),
  asyncHandler(async (req, res) => {
    const provider = String(req.params.provider)
    const row = await prisma.trackingIntegration.findUnique({ where: { provider: provider as never } })
    if (!row) throw notFound('Integration not found')
    const rows = await prisma.auditLog.findMany({
      where: { entityType: 'TrackingIntegration', entityId: row.id },
      orderBy: { createdAt: 'desc' },
      take: 20,
      include: { user: { select: { fullName: true, email: true } } },
    })
    return ok(res, {
      history: rows.map((entry) => ({
        id: entry.id,
        action: entry.action,
        createdAt: entry.createdAt.toISOString(),
        actor: entry.user?.fullName ?? entry.user?.email ?? 'System',
        previous: entry.previous,
        next: entry.next,
      })),
    })
  }),
)
