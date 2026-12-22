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

    // Appointments per day for the dashboard chart: the last 14 days, clinic time.
    const seriesDays = Array.from({ length: 14 }, (_, i) => toZonedDateString(addDays(new Date(), i - 13)))
    const seriesStart = zonedDayRange(seriesDays[0]!).start
    const seriesEnd = zonedDayRange(seriesDays[seriesDays.length - 1]!).end

    const [total, todayCount, pending, confirmed, cancelled, completed, noShow, upcoming, recent, byStatus, seriesRows, services, patients] =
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
        prisma.appointment.findMany({
          where: { startsAt: { gte: seriesStart, lt: seriesEnd } },
          select: { startsAt: true },
        }),
        prisma.service.count({ where: { isActive: true } }),
        prisma.patient.count(),
      ])

    const seriesCounts = new Map<string, number>()
    for (const row of seriesRows) {
      const day = toZonedDateString(row.startsAt)
      seriesCounts.set(day, (seriesCounts.get(day) ?? 0) + 1)
    }

    return ok(res, {
      today,
      stats: { total, today: todayCount, pending, confirmed, cancelled, completed, noShow, upcoming },
      byStatus: byStatus.map((row) => ({ status: row.status, count: row._count._all })),
      series: seriesDays.map((day) => ({ day, count: seriesCounts.get(day) ?? 0 })),
      counts: { services, patients },
      recent: recent.map(toAppointmentDto),
    })
  }),
)
