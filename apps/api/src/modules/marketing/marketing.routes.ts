import { Router } from 'express'
import { TRACKING_PROVIDERS, trackingUpdateSchema } from '@sorriso/shared'
import { asyncHandler } from '../../http/async-handler.js'
import { ok } from '../../http/respond.js'
import { parseInput } from '../../http/validate.js'
import { requirePermission } from '../../middleware/auth.js'
import { prisma } from '../../lib/prisma.js'
import { writeAudit } from '../../lib/audit.js'
import { badRequest } from '../../http/errors.js'

export const marketingRouter = Router()

marketingRouter.get(
  '/integrations',
  requirePermission('MANAGE_MARKETING'),
  asyncHandler(async (_req, res) => {
    const rows = await prisma.trackingIntegration.findMany()
    const byProvider = new Map(rows.map((row) => [row.provider, row]))
    const integrations = TRACKING_PROVIDERS.map((provider) => {
      const row = byProvider.get(provider)
      return {
        provider,
        trackingId: row?.trackingId ?? null,
        isEnabled: row?.isEnabled ?? false,
        settings: row?.settings ?? null,
        updatedAt: row?.updatedAt.toISOString() ?? null,
      }
    })
    return ok(res, { integrations })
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
    return ok(res, {
      integration: {
        provider: row.provider,
        trackingId: row.trackingId,
        isEnabled: row.isEnabled,
        settings: row.settings,
        updatedAt: row.updatedAt.toISOString(),
      },
    })
  }),
)

/** Validates the shape of a tracking ID so staff catch typos before publishing. */
marketingRouter.post(
  '/integrations/:provider/test',
  requirePermission('MANAGE_MARKETING'),
  asyncHandler(async (req, res) => {
    const provider = String(req.params.provider)
    const row = await prisma.trackingIntegration.findUnique({ where: { provider: provider as never } })
    if (!row || !row.trackingId) throw badRequest('Save a tracking ID first')

    const id = row.trackingId
    const validators: Record<string, (value: string) => boolean> = {
      META_PIXEL: (v) => /^\d{10,20}$/.test(v),
      TIKTOK_PIXEL: (v) => /^[A-Z0-9]{15,30}$/i.test(v),
      GA4: (v) => /^G-[A-Z0-9]{6,15}$/i.test(v),
      GOOGLE_ADS: (v) => /^AW-\d{6,15}$/i.test(v),
    }
    const validator = validators[provider]
    const valid = validator ? validator(id) : false
    return ok(res, { provider, valid, message: valid ? 'Tracking ID looks valid' : 'Tracking ID format does not look right' })
  }),
)
