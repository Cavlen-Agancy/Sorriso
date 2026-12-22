import { prisma } from '../../lib/prisma.js'
import { env } from '../../config/env.js'
import {
  addDays,
  startOfZonedDay,
  timeToMinutes,
  toZonedDateString,
  zonedDayOfWeek,
  zonedMonthRange,
  zonedToUtc,
} from '../../lib/time.js'
import { conflict, notFound } from '../../http/errors.js'
import { computeSlots, isFree, type Slot } from './slots.js'

export interface ClinicSettings {
  slotStepMinutes: number
  minLeadMinutes: number
  maxAdvanceDays: number
  clinicPhone: string
  clinicEmail: string
  clinicAddressAr: string
  clinicAddressEn: string
  whatsappNumber: string
}

const DEFAULT_SETTINGS: ClinicSettings = {
  slotStepMinutes: 15,
  minLeadMinutes: 60,
  maxAdvanceDays: 90,
  clinicPhone: '',
  clinicEmail: '',
  clinicAddressAr: '',
  clinicAddressEn: '',
  whatsappNumber: '',
}

export async function getClinicSettings(): Promise<ClinicSettings> {
  const rows = await prisma.setting.findMany()
  const merged: ClinicSettings = { ...DEFAULT_SETTINGS }
  for (const row of rows) {
    if (row.key in merged && row.value !== null && typeof row.value === 'object' && 'value' in (row.value as object)) {
      // stored as { value: <primitive> } for uniformity
      ;(merged as unknown as Record<string, unknown>)[row.key] = (row.value as { value: unknown }).value
    }
  }
  return merged
}

export async function saveClinicSettings(patch: Partial<ClinicSettings>): Promise<ClinicSettings> {
  const entries = Object.entries(patch).filter(([, v]) => v !== undefined)
  for (const [key, value] of entries) {
    await prisma.setting.upsert({
      where: { key },
      create: { key, value: { value: value as never } },
      update: { value: { value: value as never } },
    })
  }
  return getClinicSettings()
}

export interface DayAvailability {
  date: string
  isOpen: boolean
  reason?: 'CLOSED_DAY' | 'HOLIDAY' | 'CLOSED_PERIOD' | 'PAST' | 'NO_SLOTS'
  slots: Array<{ startAt: string; endAt: string }>
}

interface BlockingAppointment {
  startsAt: Date
  endsAt: Date
}

async function loadDayContext(dateStr: string) {
  const dayStart = startOfZonedDay(dateStr)
  const dayEnd = addDays(dayStart, 1)
  const dow = zonedDayOfWeek(dayStart)

  const [workingHours, breaks, holidays, closedPeriods] = await Promise.all([
    prisma.workingHours.findUnique({ where: { dayOfWeek: dow } }),
    prisma.breakPeriod.findMany({ where: { dayOfWeek: dow } }),
    prisma.holiday.findFirst({ where: { date: new Date(`${dateStr}T00:00:00.000Z`) } }),
    prisma.closedPeriod.findMany({ where: { startsAt: { lt: dayEnd }, endsAt: { gt: dayStart } } }),
  ])

  return { dayStart, dayEnd, dow, workingHours, breaks, holidays, closedPeriods }
}

async function loadBusy(dayStart: Date, dayEnd: Date, excludeAppointmentId?: string): Promise<BlockingAppointment[]> {
  const rows = await prisma.appointment.findMany({
    where: {
      status: { in: ['PENDING', 'CONFIRMED'] },
      startsAt: { lt: dayEnd },
      endsAt: { gt: dayStart },
      ...(excludeAppointmentId ? { id: { not: excludeAppointmentId } } : {}),
    },
    select: { startsAt: true, endsAt: true },
  })
  return rows
}

function minutesFromDayStart(dayStart: Date, instant: Date): number {
  return Math.round((instant.getTime() - dayStart.getTime()) / 60_000)
}

export async function getDayAvailability(
  serviceId: string,
  dateStr: string,
  options: { excludeAppointmentId?: string; ignoreLeadTime?: boolean } = {},
): Promise<DayAvailability> {
  const service = await prisma.service.findFirst({ where: { id: serviceId, isActive: true, deletedAt: null } })
  if (!service) throw notFound('Service not found or inactive')

  const settings = await getClinicSettings()
  const { dayStart, dayEnd, workingHours, breaks, holidays, closedPeriods } = await loadDayContext(dateStr)

  if (holidays) return { date: dateStr, isOpen: false, reason: 'HOLIDAY', slots: [] }
  if (!workingHours || !workingHours.isOpen) return { date: dateStr, isOpen: false, reason: 'CLOSED_DAY', slots: [] }

  const openMinute = timeToMinutes(workingHours.openTime)
  const closeMinute = timeToMinutes(workingHours.closeTime)
  if (closeMinute <= openMinute) return { date: dateStr, isOpen: false, reason: 'CLOSED_DAY', slots: [] }

  const now = new Date()
  if (dayEnd.getTime() <= now.getTime()) return { date: dateStr, isOpen: false, reason: 'PAST', slots: [] }

  const busy = await loadBusy(dayStart, dayEnd, options.excludeAppointmentId)

  const closedRanges: Array<[number, number]> = closedPeriods.map((p) => [
    Math.max(0, minutesFromDayStart(dayStart, p.startsAt)),
    Math.min(1440, minutesFromDayStart(dayStart, p.endsAt)),
  ])
  const breakRanges: Array<[number, number]> = breaks.map((b) => [timeToMinutes(b.startTime), timeToMinutes(b.endTime)])
  const busyRanges: Array<[number, number]> = busy.map((a) => [
    minutesFromDayStart(dayStart, a.startsAt),
    minutesFromDayStart(dayStart, a.endsAt),
  ])

  const minStartMinute = options.ignoreLeadTime
    ? undefined
    : minutesFromDayStart(dayStart, new Date(now.getTime() + settings.minLeadMinutes * 60_000))

  const slots: Slot[] = computeSlots({
    openMinute,
    closeMinute,
    durationMinutes: service.durationMinutes,
    stepMinutes: settings.slotStepMinutes,
    breaks: breakRanges,
    busy: busyRanges,
    closed: closedRanges,
    minStartMinute,
  })

  if (slots.length === 0) {
    const allClosed = closedRanges.some(([s, e]) => s <= openMinute && e >= closeMinute)
    return { date: dateStr, isOpen: !allClosed, reason: allClosed ? 'CLOSED_PERIOD' : 'NO_SLOTS', slots: [] }
  }

  return {
    date: dateStr,
    isOpen: true,
    slots: slots.map((slot) => ({
      startAt: new Date(dayStart.getTime() + slot.startMinute * 60_000).toISOString(),
      endAt: new Date(dayStart.getTime() + slot.endMinute * 60_000).toISOString(),
    })),
  }
}

export interface MonthAvailability {
  month: string
  days: Array<{ date: string; isOpen: boolean; availableCount: number }>
}

export async function getMonthAvailability(serviceId: string, monthStr: string): Promise<MonthAvailability> {
  const service = await prisma.service.findFirst({ where: { id: serviceId, isActive: true, deletedAt: null } })
  if (!service) throw notFound('Service not found or inactive')
  const settings = await getClinicSettings()
  const { start, end } = zonedMonthRange(monthStr)

  const horizon = addDays(new Date(), settings.maxAdvanceDays)
  const days: MonthAvailability['days'] = []
  let cursor = start
  while (cursor < end) {
    const dateStr = toZonedDateString(cursor)
    if (cursor.getTime() > horizon.getTime()) {
      days.push({ date: dateStr, isOpen: false, availableCount: 0 })
    } else {
      const day = await getDayAvailability(serviceId, dateStr)
      days.push({ date: dateStr, isOpen: day.isOpen, availableCount: day.slots.length })
    }
    cursor = addDays(cursor, 1)
  }
  return { month: monthStr, days }
}

/**
 * Hard validation used before writing an appointment. The database exclusion
 * constraint is the real guarantee; this produces a helpful error first.
 */
export async function assertSlotIsBookable(params: {
  serviceId: string
  startsAt: Date
  endsAt: Date
  excludeAppointmentId?: string
  ignoreLeadTime?: boolean
}): Promise<void> {
  const dateStr = toZonedDateString(params.startsAt)
  const day = await getDayAvailability(params.serviceId, dateStr, {
    excludeAppointmentId: params.excludeAppointmentId,
    ignoreLeadTime: params.ignoreLeadTime,
  })
  if (!day.isOpen) {
    throw conflict('The clinic is closed at that time', { reason: day.reason })
  }
  const wanted = params.startsAt.toISOString()
  const match = day.slots.find((slot) => slot.startAt === wanted)
  if (!match) {
    throw conflict('That time is not available', { date: dateStr })
  }
}

/** Availability for staff-side validation of an arbitrary range on a day. */
export async function isRangeFree(
  dayStart: Date,
  startMinute: number,
  endMinute: number,
  excludeAppointmentId?: string,
): Promise<boolean> {
  const dayEnd = addDays(dayStart, 1)
  const busy = await loadBusy(dayStart, dayEnd, excludeAppointmentId)
  const ranges: Array<[number, number]> = busy.map((a) => [
    minutesFromDayStart(dayStart, a.startsAt),
    minutesFromDayStart(dayStart, a.endsAt),
  ])
  return isFree(startMinute, endMinute, ranges)
}

export { zonedToUtc, env }
