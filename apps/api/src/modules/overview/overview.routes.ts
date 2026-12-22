import { Router } from 'express'
import { asyncHandler } from '../../http/async-handler.js'
import { ok } from '../../http/respond.js'
import { requirePermission } from '../../middleware/auth.js'
import { prisma } from '../../lib/prisma.js'
import { addDays, toZonedDateString, zonedDayRange } from '../../lib/time.js'
import { toAppointmentDto } from '../appointments/appointments.service.js'

export const overviewRouter = Router()

overviewRouter.get(
  '/',
  requirePermission('VIEW_DASHBOARD'),
  asyncHandler(async (_req, res) => {
    const today = toZonedDateString(new Date())
    const { start: todayStart, end: todayEnd } = zonedDayRange(today)
    const weekEnd = zonedDayRange(toZonedDateString(addDays(new Date(), 7))).end

    const [total, todayCount, pending, confirmed, cancelled, completed, noShow, upcoming, recent, byStatus] =
      await Promise.all([
        prisma.appointment.count(),
        prisma.appointment.count({ where: { startsAt: { gte: todayStart, lt: todayEnd } } }),
        prisma.appointment.count({ where: { status: 'PENDING' } }),
        prisma.appointment.count({ where: { status: 'CONFIRMED' } }),
        prisma.appointment.count({ where: { status: 'CANCELLED' } }),
        prisma.appointment.count({ where: { status: 'COMPLETED' } }),
        prisma.appointment.count({ where: { status: 'NO_SHOW' } }),
        prisma.appointment.count({
          where: { startsAt: { gte: todayStart, lt: weekEnd }, status: { in: ['PENDING', 'CONFIRMED'] } },
        }),
        prisma.appointment.findMany({
          orderBy: { createdAt: 'desc' },
          take: 8,
          include: {
            patient: true,
            service: { select: { id: true, nameAr: true, nameEn: true } },
            createdBy: { select: { id: true, fullName: true } },
          },
        }),
        prisma.appointment.groupBy({ by: ['status'], _count: { _all: true } }),
      ])

    return ok(res, {
      today,
      stats: { total, today: todayCount, pending, confirmed, cancelled, completed, noShow, upcoming },
      byStatus: byStatus.map((row) => ({ status: row.status, count: row._count._all })),
      recent: recent.map(toAppointmentDto),
    })
  }),
)
