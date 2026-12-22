import { Router } from 'express'
import { z } from 'zod'
import { paginationSchema } from '@sorriso/shared'
import { asyncHandler } from '../../http/async-handler.js'
import { ok, paginated } from '../../http/respond.js'
import { parseInput } from '../../http/validate.js'
import { requirePermission } from '../../middleware/auth.js'
import { prisma } from '../../lib/prisma.js'

export const notificationsRouter = Router()

const listQuery = paginationSchema.extend({ unreadOnly: z.coerce.boolean().optional() })

notificationsRouter.get(
  '/',
  requirePermission('VIEW_APPOINTMENTS'),
  asyncHandler(async (req, res) => {
    const query = parseInput(listQuery, req.query)
    const userId = req.user!.id

    const where = query.unreadOnly
      ? { reads: { none: { userId } } }
      : {}

    const [rows, total] = await Promise.all([
      prisma.notification.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (query.page - 1) * query.pageSize,
        take: query.pageSize,
        include: { reads: { where: { userId }, select: { readAt: true } } },
      }),
      prisma.notification.count({ where }),
    ])

    const items = rows.map((row) => ({
      id: row.id,
      type: row.type,
      title: row.title,
      body: row.body,
      entityType: row.entityType,
      entityId: row.entityId,
      createdAt: row.createdAt.toISOString(),
      isRead: row.reads.length > 0,
    }))
    return paginated(res, items, query.page, query.pageSize, total)
  }),
)

notificationsRouter.get(
  '/unread-count',
  requirePermission('VIEW_APPOINTMENTS'),
  asyncHandler(async (req, res) => {
    const count = await prisma.notification.count({ where: { reads: { none: { userId: req.user!.id } } } })
    return ok(res, { count })
  }),
)

notificationsRouter.post(
  '/read-all',
  requirePermission('VIEW_APPOINTMENTS'),
  asyncHandler(async (req, res) => {
    const userId = req.user!.id
    const unread = await prisma.notification.findMany({
      where: { reads: { none: { userId } } },
      select: { id: true },
    })
    if (unread.length > 0) {
      await prisma.notificationRead.createMany({
        data: unread.map((n) => ({ notificationId: n.id, userId })),
        skipDuplicates: true,
      })
    }
    return ok(res, { marked: unread.length })
  }),
)

notificationsRouter.post(
  '/:id/read',
  requirePermission('VIEW_APPOINTMENTS'),
  asyncHandler(async (req, res) => {
    const notificationId = String(req.params.id)
    const userId = req.user!.id
    await prisma.notificationRead.upsert({
      where: { notificationId_userId: { notificationId, userId } },
      create: { notificationId, userId },
      update: {},
    })
    return ok(res, { success: true })
  }),
)
