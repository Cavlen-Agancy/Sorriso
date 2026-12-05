// Customer/admin/staff cancellation. Cancellation frees the slot immediately;
// double cancellation is a no-op (guarded status flip, idempotent replay).
// Bookings are confirmed at creation, so there is no refund flow.

import { isStatusTransitionAllowed } from '../../shared/booking.ts'
import { notifyAdmins, notifyUser } from './admin-notifications.ts'
import { queueCancelMails } from './outbox.ts'
import { dispatchBookingMarketingEvent } from './marketing/dispatch.ts'

export type CancelBy = 'CUSTOMER' | 'ADMIN' | 'STAFF'

export interface CancelOutcome {
  alreadyCancelled: boolean
  bookingId: string
}

export async function cancelBooking(input: {
  bookingId: string
  cancelledBy: CancelBy
  reason?: string | null
  initiatedBy?: string | null
}): Promise<CancelOutcome> {
  const booking = await prisma.booking.findUnique({ where: { id: input.bookingId } })
  if (!booking) throw createError({ statusCode: 404, statusMessage: 'Booking not found' })

  // Idempotent replay: already closed → current state, no new side effects.
  if (
    booking.status === 'CANCELLED' || booking.status === 'CANCELLED_BY_STAFF'
    || (booking as any).cancelledAt
  ) {
    return { alreadyCancelled: true, bookingId: booking.id }
  }
  if (!isStatusTransitionAllowed(booking.status, 'CANCELLED')) {
    throw createError({ statusCode: 400, statusMessage: 'Booking cannot be cancelled in its current state' })
  }

  const wasAssignedStaffId = booking.assignedStaffId as string | null
  const reason = input.reason?.trim() || null

  // Guarded flip: exactly one concurrent canceller wins; losers replay.
  const flipped = await prisma.booking.updateMany({
    where: {
      id: booking.id,
      status: { in: ['UNASSIGNED', 'ASSIGNED'] },
      cancelledAt: null,
    },
    data: {
      status: 'CANCELLED',
      cancelledAt: new Date(),
      cancelledBy: input.cancelledBy,
      cancellationReason: reason,
    },
  })
  if (flipped.count === 0) {
    return { alreadyCancelled: true, bookingId: booking.id }
  }

  await prisma.$transaction(async (tx) => {
    await tx.bookingAssignment.updateMany({
      where: { bookingId: booking.id, unassignedAt: null },
      data: { unassignedAt: new Date(), reason: `Cancelled by ${input.cancelledBy.toLowerCase()}` },
    })
    await tx.booking.update({
      where: { id: booking.id },
      data: { assignedStaffId: null },
    })
  })

  if (wasAssignedStaffId) {
    await notifyUser(wasAssignedStaffId, {
      type: 'booking_cancelled_by_staff',
      relatedEntityId: booking.id,
      url: '/admin/appointments?tab=my-bookings',
      titleEn: `Booking cancelled (${booking.bookingNumber})`,
      titleAr: `تم إلغاء الحجز (${booking.bookingNumber})`,
      bodyEn: 'The slot is free again.',
      bodyAr: 'الموعد أصبح متاحًا مرة أخرى.',
    })
  }

  await queueCancelMails(booking.id)

  // Marketing cancellation events are off by default and never block the
  // cancellation response. The dispatcher enforces consent and dedupe.
  void dispatchBookingMarketingEvent('BookingCancelled', booking.id).catch(() => null)

  return { alreadyCancelled: false, bookingId: booking.id }
}
