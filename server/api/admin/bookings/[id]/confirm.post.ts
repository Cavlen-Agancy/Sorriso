import { requirePermission } from '../../../../utils/auth'
import { logAudit } from '../../../../utils/audit'
import { isTerminalBookingStatus } from '../../../../../shared/booking'

// Reception confirms a booking after talking to the patient. This does not
// send anything to the patient: the staff member confirms on WhatsApp/phone
// and then records it here.
export default defineEventHandler(async (event) => {
  const user = await requirePermission(event, 'bookings.view_all')
  const id = getRouterParam(event, 'id') || ''

  const booking = await prisma.booking.findUnique({ where: { id } })
  if (!booking) throw createError({ statusCode: 404, statusMessage: 'Booking not found' })
  if (isTerminalBookingStatus(booking.status)) {
    throw createError({ statusCode: 409, statusMessage: 'Booking is already closed' })
  }

  const updated = await prisma.booking.update({
    where: { id },
    data: { confirmedAt: new Date(), confirmedBy: user.userId },
  })

  await logAudit({
    entityType: 'booking',
    entityId: updated.id,
    entityName: updated.bookingNumber,
    action: 'updated',
    details: 'Confirmed by staff',
    user,
  })

  return { ok: true, confirmedAt: updated.confirmedAt }
})
