import { getBookingSettings } from '../../../../utils/booking-payments'
import { cancelBooking } from '../../../../utils/booking-cancel'
import { parseBody } from '../../../../utils/validate'
import { z } from 'zod'

// Customer self-cancellation. Allowed only for active bookings earlier than
// the cancellation window (default 24h). The window is enforced server-side.
export default defineEventHandler(async (event) => {
  const token = getRouterParam(event, 'token') || ''
  if (!token) throw createError({ statusCode: 404, statusMessage: 'Booking not found' })
  const body = await parseBody(event, z.object({
    reason: z.string().trim().max(500).nullish(),
  }))

  const booking = await prisma.booking.findUnique({ where: { manageToken: token } })
  if (!booking) throw createError({ statusCode: 404, statusMessage: 'Booking not found' })

  const settings = await getBookingSettings()
  const windowHours = (settings as any)?.cancellationWindowHours ?? 24
  const active = (booking.status === 'UNASSIGNED' || booking.status === 'ASSIGNED') && !(booking as any).cancelledAt
  // Replays of an already-cancelled booking delegate to the idempotent flow
  // below (no-op success).
  if (active) {
    if (booking.startsAt.getTime() - Date.now() < windowHours * 3600000) {
      throw createError({ statusCode: 400, statusMessage: 'Online cancellation is only possible up to 24 hours before the appointment' })
    }
  }

  return cancelBooking({
    bookingId: booking.id,
    cancelledBy: 'CUSTOMER',
    reason: body.reason?.trim() || null,
    initiatedBy: 'customer',
  })
})
