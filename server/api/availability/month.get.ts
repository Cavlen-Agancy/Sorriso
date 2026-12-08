import { BOOKING_HORIZON_DAYS_DEFAULT } from '../../../shared/booking'
import { daysFromToday, tzDayStr, tzParts } from '../../utils/booking-slots'
import { getBookingSettings } from '../../utils/booking-payments'
import { isSalonClosedOnDay } from '../../utils/staff-availability'

// Month-level openness for the public booking calendar: which days can be
// picked at all (salon open, not on a closure, inside the booking horizon).
// Actual times are still resolved per day by /api/availability, and the
// server re-validates every date on booking creation.
export default defineEventHandler(async (event) => {
  const q = getQuery(event)
  const month = typeof q.month === 'string' ? q.month.trim() : ''
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
    throw createError({ statusCode: 400, statusMessage: 'month=YYYY-MM is required' })
  }

  const settings = await getBookingSettings()
  const tz = settings.timezone
  const today = tzDayStr(Date.now(), tz)
  const [year, monthNum] = month.split('-').map(Number)
  const daysInMonth = new Date(Date.UTC(year!, monthNum!, 0)).getUTCDate()

  const hours = await prisma.workingHours.findMany()
  const byWeekday = new Map(hours.map(h => [h.weekday, h]))

  const days: { day: string, open: boolean, reason: string }[] = []
  for (let d = 1; d <= daysInMonth; d++) {
    const day = `${month}-${String(d).padStart(2, '0')}`
    const ahead = daysFromToday(day, today)
    let open = ahead >= 0 && ahead <= BOOKING_HORIZON_DAYS_DEFAULT
    let reason = ''
    if (!open) {
      reason = ahead < 0 ? 'past' : 'horizon'
    } else {
      const weekday = tzParts(Date.parse(`${day}T12:00:00Z`), tz).weekday
      const h = byWeekday.get(weekday)
      if (!h || h.isClosed) {
        open = false
        reason = 'closed'
      } else if (await isSalonClosedOnDay(day)) {
        open = false
        reason = 'closure'
      }
    }
    days.push({ day, open, reason })
  }

  return { month, timezone: tz, today, horizonDays: BOOKING_HORIZON_DAYS_DEFAULT, days }
})
