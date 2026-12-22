import { Router } from 'express'
import { serviceInputSchema, serviceUpdateSchema } from '@sorriso/shared'
import { asyncHandler } from '../../http/async-handler.js'
import { created, ok } from '../../http/respond.js'
import { parseInput } from '../../http/validate.js'
import { requirePermission } from '../../middleware/auth.js'
import { writeAudit } from '../../lib/audit.js'
import { prisma } from '../../lib/prisma.js'
import { archiveService, createService, getService, listServices, updateService } from './services.service.js'

export const servicesRouter = Router()

servicesRouter.get(
  '/',
  requirePermission('VIEW_APPOINTMENTS'),
  asyncHandler(async (req, res) => {
    const includeInactive = req.query.includeInactive === 'true'
    return ok(res, { services: await listServices({ includeInactive }) })
  }),
)

servicesRouter.get(
  '/:id',
  requirePermission('VIEW_APPOINTMENTS'),
  asyncHandler(async (req, res) => ok(res, { service: await getService(String(req.params.id), { includeInactive: true }) })),
)

servicesRouter.post(
  '/',
  requirePermission('MANAGE_SERVICES'),
  asyncHandler(async (req, res) => {
    const input = parseInput(serviceInputSchema, req.body)
    const service = await createService(input)
    await writeAudit(prisma, {
      userId: req.user!.id,
      action: 'SERVICE_CREATED',
      entityType: 'Service',
      entityId: service.id,
      next: { nameEn: service.nameEn, durationMinutes: service.durationMinutes },
      ip: req.ip,
    })
    return created(res, { service })
  }),
)

servicesRouter.patch(
  '/:id',
  requirePermission('MANAGE_SERVICES'),
  asyncHandler(async (req, res) => {
    const input = parseInput(serviceUpdateSchema, req.body)
    const before = await getService(String(req.params.id), { includeInactive: true })
    const service = await updateService(String(req.params.id), input)
    await writeAudit(prisma, {
      userId: req.user!.id,
      action: 'SERVICE_UPDATED',
      entityType: 'Service',
      entityId: service.id,
      previous: { nameEn: before.nameEn, durationMinutes: before.durationMinutes, isActive: before.isActive },
      next: { nameEn: service.nameEn, durationMinutes: service.durationMinutes, isActive: service.isActive },
      ip: req.ip,
    })
    return ok(res, { service })
  }),
)

servicesRouter.delete(
  '/:id',
  requirePermission('MANAGE_SERVICES'),
  asyncHandler(async (req, res) => {
    const service = await archiveService(String(req.params.id))
    await writeAudit(prisma, {
      userId: req.user!.id,
      action: 'SERVICE_ARCHIVED',
      entityType: 'Service',
      entityId: service.id,
      next: { isActive: false },
      ip: req.ip,
    })
    return ok(res, { service })
  }),
)
