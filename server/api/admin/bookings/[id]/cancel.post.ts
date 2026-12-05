import { requirePermission } from '../../../../utils/auth'
import { parseBody } from '../../../../utils/validate'
import { cancelBooking } from '../../../../utils/booking-cancel'
import { logAudit } from '../../../../utils/audit'
import { z } from 'zod'

// Admin cancellation. No cancellation window: the admin decides
// (emergency, salon closure, ...). There is no refund step.
const adminCancelSchema = z.object({
  reason: z.string().trim().max(500).nullish(),
})

export default defineEventHandler(async (event) => {
  const user = await requirePermission(event, 'bookings.view_all')
  const id = getRouterParam(event, 'id') || ''
  const body = await parseBody(event, adminCancelSchema)

  const booking = await prisma.booking.findUnique({ where: { id } })
  if (!booking) throw createError({ statusCode: 404, statusMessage: 'Booking not found' })

  const outcome = await cancelBooking({
    bookingId: booking.id,
    cancelledBy: 'ADMIN',
    reason: body.reason?.trim() || null,
    initiatedBy: user.userId,
  })
  await logAudit({
    entityType: 'booking',
    entityId: booking.id,
    entityName: booking.bookingNumber,
    action: 'updated',
    details: `Cancelled by admin${body.reason?.trim() ? `: ${body.reason.trim()}` : ''}`,
    user,
  })
  return outcome
})
