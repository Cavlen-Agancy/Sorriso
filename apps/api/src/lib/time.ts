import { env } from '../config/env.js'

const TZ = env.clinicTimezone

/** Offset (ms) of the given zone at the given instant. */
export function getTimezoneOffsetMs(date: Date, tz: string = TZ): number {
  const dtf = new Intl.DateTimeFormat('en-US', {
    timeZone: tz,
    hour12: false,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
  const parts = dtf.formatToParts(date)
  const pick = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0)
  const asUtc = Date.UTC(
    pick('year'),
    pick('month') - 1,
    pick('day'),
    pick('hour') % 24,
    pick('minute'),
    pick('second'),
  )
  return asUtc - date.getTime()
}

/** '2026-01-05' + '09:30' in the clinic timezone -> absolute Date. */
export function zonedToUtc(dateStr: string, timeStr: string, tz: string = TZ): Date {
  const [y, m, d] = dateStr.split('-').map(Number)
  const [hh, mm] = timeStr.split(':').map(Number)
  const wallClockAsUtc = Date.UTC(y, m - 1, d, hh, mm, 0, 0)
  let offset = getTimezoneOffsetMs(new Date(wallClockAsUtc), tz)
  let instant = wallClockAsUtc - offset
  // Re-evaluate once for DST transitions.
  offset = getTimezoneOffsetMs(new Date(instant), tz)
  instant = wallClockAsUtc - offset
  return new Date(instant)
}

function zonedParts(date: Date, tz: string = TZ) {
  const dtf = new Intl.DateTimeFormat('en-CA', {
    timeZone: tz,
    hour12: false,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    weekday: 'short',
  })
  const parts = dtf.formatToParts(date)
  const pick = (type: string) => parts.find((p) => p.type === type)?.value ?? ''
  return {
    year: pick('year'),
    month: pick('month'),
    day: pick('day'),
    hour: pick('hour'),
    minute: pick('minute'),
    weekday: pick('weekday'),
  }
}

/** YYYY-MM-DD in the clinic timezone. */
export function toZonedDateString(date: Date, tz: string = TZ): string {
  const p = zonedParts(date, tz)
  return `${p.year}-${p.month}-${p.day}`
}

/** HH:mm in the clinic timezone. */
export function toZonedTimeString(date: Date, tz: string = TZ): string {
  const p = zonedParts(date, tz)
  return `${p.hour === '24' ? '00' : p.hour}:${p.minute}`
}

const WEEKDAY_INDEX: Record<string, number> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
}

/** 0 = Sunday ... 6 = Saturday, evaluated in the clinic timezone. */
export function zonedDayOfWeek(date: Date, tz: string = TZ): number {
  const p = zonedParts(date, tz)
  return WEEKDAY_INDEX[p.weekday] ?? new Date(date).getUTCDay()
}

export function addMinutes(date: Date, minutes: number): Date {
  return new Date(date.getTime() + minutes * 60_000)
}

export function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * 86_400_000)
}

export function timeToMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number)
  return h * 60 + m
}

export function minutesToTime(minutes: number): string {
  const h = Math.floor(minutes / 60) % 24
  const m = minutes % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

/** Start of a clinic-local calendar day, as an absolute instant. */
export function startOfZonedDay(dateStr: string, tz: string = TZ): Date {
  return zonedToUtc(dateStr, '00:00', tz)
}

/** Inclusive-exclusive instant range covering a clinic-local day. */
export function zonedDayRange(dateStr: string, tz: string = TZ): { start: Date; end: Date } {
  const start = startOfZonedDay(dateStr, tz)
  return { start, end: addDays(start, 1) }
}

/** Month range (first day 00:00 to first day of next month 00:00). */
export function zonedMonthRange(monthStr: string, tz: string = TZ): { start: Date; end: Date } {
  const [y, m] = monthStr.split('-').map(Number)
  const start = zonedToUtc(`${y}-${String(m).padStart(2, '0')}-01`, '00:00', tz)
  const nextY = m === 12 ? y + 1 : y
  const nextM = m === 12 ? 1 : m + 1
  const end = zonedToUtc(`${nextY}-${String(nextM).padStart(2, '0')}-01`, '00:00', tz)
  return { start, end }
}

export function isoDate(date: Date): string {
  return date.toISOString().slice(0, 10)
}
