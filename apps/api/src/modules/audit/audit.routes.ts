import { Router } from 'express'
import { auditLogQuerySchema } from '@sorriso/shared'
import type { Prisma } from '@prisma/client'
import { asyncHandler } from '../../http/async-handler.js'
import { paginated } from '../../http/respond.js'
import { parseInput } from '../../http/validate.js'
import { requirePermission } from '../../middleware/auth.js'
import { prisma } from '../../lib/prisma.js'
import { zonedDayRange } from '../../lib/time.js'

export const auditRouter = Router()

auditRouter.get(
  '/',
  requirePermission('VIEW_AUDIT_LOGS'),
  asyncHandler(async (req, res) => {
    const query = parseInput(auditLogQuerySchema, req.query)
    const where: Prisma.AuditLogWhereInput = {}
    if (query.action) where.action = { contains: query.action, mode: 'insensitive' }
    if (query.entityType) where.entityType = query.entityType
    if (query.userId) where.userId = query.userId
    if (query.from || query.to) {
      where.createdAt = {
        ...(query.from ? { gte: zonedDayRange(query.from).start } : {}),
        ...(query.to ? { lt: zonedDayRange(query.to).end } : {}),
      }
    }

    const [rows, total] = await Promise.all([
      prisma.auditLog.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (query.page - 1) * query.pageSize,
        take: query.pageSize,
        include: { user: { select: { id: true, fullName: true, email: true } } },
      }),
      prisma.auditLog.count({ where }),
    ])

    const items = rows.map((row) => ({
      id: row.id,
      action: row.action,
      entityType: row.entityType,
      entityId: row.entityId,
      previous: row.previous,
      next: row.next,
      ip: row.ip,
      createdAt: row.createdAt.toISOString(),
      user: row.user,
    }))
    return paginated(res, items, query.page, query.pageSize, total)
  }),
)
