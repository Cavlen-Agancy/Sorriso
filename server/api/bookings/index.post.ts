import {
  daysFromToday,
  isOnSlotStep,
  parseDayStr,
  tzDayStr,
  tzParts,
  wallToUtcMs,
} from '../../utils/booking-slots'
import {
  getBookingSettings,
  newBookingNumber,
  newIdempotencyKey,
  newPublicToken,
} from '../../utils/booking-payments'
import {
  isSalonClosedOnDay,
  isStaffBusy,
  isStaffOnTimeOff,
  loadDayBookings,
  pickStaffForSlot,
  slotFitsHours,
  staffScheduleForDay,
} from '../../utils/staff-availability'
import { bookingCreateSchema, parseBody } from '../../utils/validate'
import { BOOKING_HORIZON_DAYS_DEFAULT } from '../../../shared/booking'
import { LEGAL_MARKETING_VERSION, LEGAL_PRIVACY_VERSION, LEGAL_TERMS_VERSION } from '../../../shared/legal'
import { getClientIp } from '../../utils/client-ip'
import { notifyAdmins, notifyUser } from '../../utils/admin-notifications'
import { queueBookingMail } from '../../utils/outbox'
import { dispatchBookingMarketingEvent } from '../../utils/marketing/dispatch'
import { toCustomerLocale } from '../../utils/customer-mails'

// Guest booking creation. A booking is confirmed at creation: no payment step,
// no hold and no gateway. Amounts/currency are not collected at all.
// Overlap is re-checked inside the transaction so two customers cannot take
// the same slot. The customer chooses a staff member (or "any"); the slot is
// reserved and assigned immediately.
export default defineEventHandler(async (event) => {
  const body = await parseBody(event, bookingCreateSchema)
  const settings = await getBookingSettings()
  const tz = settings.timezone
  // AUDIT P2-13: Meta CAPI match signals, stored only with marketing consent.
  const marketingConsent = Boolean(body.marketingConsent)
  const clientIp = marketingConsent ? getClientIp(event) : ''
  const metaClientIp = clientIp && clientIp !== 'unknown' ? clientIp : null
  const metaClientUa = marketingConsent
    ? (getRequestHeader(event, 'user-agent') || '').slice(0, 1024) || null
    : null

  const service = await prisma.service.findFirst({
    where: { slug: body.serviceSlug, isActive: true },
  })
  if (!service) throw createError({ statusCode: 404, statusMessage: 'Service not found' })

  // Idempotent retry: a re-sent client key returns the original booking.
  if (body.idempotencyKey) {
    const existing = await prisma.booking.findUnique({ where: { idempotencyKey: body.idempotencyKey } })
    if (existing) {
      return {
        token: existing.publicToken,
        bookingNumber: existing.bookingNumber,
        startsAt: existing.startsAt,
        status: existing.status,
        assignedStaffId: existing.assignedStaffId,
        staffChoice: (existing as any).staffChoice ?? 'ANY',
        created: false,
      }
    }
  }

  const startsAt = new Date(body.startsAt)
  if (!Number.isFinite(startsAt.getTime())) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid startsAt' })
  }
  const now = new Date()
  if (startsAt.getTime() <= now.getTime()) {
    throw createError({ statusCode: 400, statusMessage: 'Slot must be in the future' })
  }
  if (startsAt.getTime() < now.getTime() + settings.bookingMinLeadMin * 60000) {
    throw createError({ statusCode: 400, statusMessage: 'Slot is too soon to book online' })
  }
  const dayStr = tzDayStr(startsAt.getTime(), tz)
  const dayParts = parseDayStr(dayStr)
  if (!dayParts) throw createError({ statusCode: 400, statusMessage: 'Invalid date' })
  const ahead = daysFromToday(dayStr, tzDayStr(now.getTime(), tz))
  if (ahead < 0 || ahead > BOOKING_HORIZON_DAYS_DEFAULT) {
    throw createError({ statusCode: 400, statusMessage: 'Date is outside the booking horizon' })
  }

  if (await isSalonClosedOnDay(dayStr)) {
    throw createError({ statusCode: 409, statusMessage: 'The clinic is closed on this day' })
  }
  const dayWeekday = tzParts(Date.parse(`${dayStr}T12:00:00Z`), tz).weekday
  const hours = await prisma.workingHours.findUnique({ where: { weekday: dayWeekday } })
  if (!hours || hours.isClosed) {
    throw createError({ statusCode: 409, statusMessage: 'The clinic is closed on this day' })
  }
  if (!isOnSlotStep(startsAt.getTime(), dayStr, hours.openMin, settings.slotStepMin, tz)) {
    throw createError({ statusCode: 400, statusMessage: 'Slot is not on the booking grid' })
  }
  const wall = tzParts(startsAt.getTime(), tz)
  const wallMin = wall.hour * 60 + wall.minute
  if (wallMin < hours.openMin || wallMin + service.durationMin > hours.closeMin) {
    throw createError({ statusCode: 409, statusMessage: 'Slot is outside working hours' })
  }

  // Requested staff: specific id or ANY (missing/empty/'any').
  const requestedStaffId = body.staffId && body.staffId !== 'any' ? body.staffId : null
  const staffChoice = requestedStaffId ? 'SPECIFIC' : 'ANY'
  if (requestedStaffId) {
    const target = await prisma.adminUser.findUnique({
      where: { id: requestedStaffId },
      include: { staffProfile: true, staffServices: { select: { serviceId: true } } },
    })
    if (!target || !target.isActive || target.role !== 'STAFF') {
      throw createError({ statusCode: 400, statusMessage: 'Selected staff member is not available' })
    }
    if (target.staffProfile && target.staffProfile.isBookable === false) {
      throw createError({ statusCode: 400, statusMessage: 'Selected staff member is not available' })
    }
    if (target.staffServices.length > 0 && !target.staffServices.some(s => s.serviceId === service.id)) {
      throw createError({ statusCode: 400, statusMessage: 'Selected staff member does not offer this service' })
    }
    const dayHours = await staffScheduleForDay(
      target.id, dayWeekday, { openMin: hours.openMin, closeMin: hours.closeMin, isClosed: hours.isClosed },
    )
    if (!slotFitsHours(wallMin, service.durationMin, dayHours)) {
      throw createError({ statusCode: 409, statusMessage: 'Selected staff member is not available at this time' })
    }
    if (await isStaffOnTimeOff(target.id, startsAt.getTime(), startsAt.getTime() + service.durationMin * 60000)) {
      throw createError({ statusCode: 409, statusMessage: 'Selected staff member is not available at this time' })
    }
  }

  const startMs = startsAt.getTime()
  const endMs = startMs + service.durationMin * 60000
  const dayStartMs = wallToUtcMs(dayParts.year, dayParts.month, dayParts.day, 0, 0, tz)
  const dayEndMs = wallToUtcMs(dayParts.year, dayParts.month, dayParts.day, 23, 59, tz) + 59999

  const created = await prisma.$transaction(async (tx) => {
    // Serialize creation per salon + salon-local calendar day: concurrent
    // requests for any overlapping slots on this day queue here, then re-check
    // overlaps below inside the same lock. One lock (not per staff) keeps
    // "any staff" checks across several staff members deadlock-free.
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext('salon'), hashtext(${dayStr}))`
    const dayRows = await loadDayBookings(startMs - 1440 * 60000, endMs, tx)
    let assignedStaffId: string
    if (requestedStaffId) {
      if (isStaffBusy(requestedStaffId, service.id, startMs, endMs, dayRows)) {
        throw createError({ statusCode: 409, statusMessage: 'Slot just got booked' })
      }
      assignedStaffId = requestedStaffId
    }
    else {
      const picked = await pickStaffForSlot({
        serviceId: service.id,
        startMs,
        endMs,
        wallMin,
        durationMin: service.durationMin,
        weekday: dayWeekday,
        salon: { openMin: hours.openMin, closeMin: hours.closeMin, isClosed: hours.isClosed },
        dayRows,
        dayStartMs,
        dayEndMs,
        client: tx,
      })
      if (!picked) {
        throw createError({ statusCode: 409, statusMessage: 'Slot just got booked' })
      }
      assignedStaffId = picked.id
    }
    // bookingNumber retry on (unlikely) collision.
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const booking = await tx.booking.create({
          data: {
            bookingNumber: newBookingNumber(),
            serviceId: service.id,
            customerName: body.customerName.trim(),
            customerPhone: body.customerPhone.trim(),
            customerEmail: body.customerEmail?.trim() || null,
            startsAt,
            durationMinSnapshot: service.durationMin,
            idempotencyKey: body.idempotencyKey || newIdempotencyKey(),
            status: 'ASSIGNED',
            staffChoice,
            assignedStaffId,
            locale: toCustomerLocale(body.locale),
            manageToken: newPublicToken(),
            whatsappReminder: Boolean(body.whatsappReminder),
            notes: body.note?.trim() || null,
            publicToken: newPublicToken(),
            marketingConsent,
            marketingConsentAt: body.marketingConsent ? now : null,
            marketingConsentVersion: body.marketingConsent ? LEGAL_MARKETING_VERSION : null,
            termsAcceptedAt: now,
            termsVersion: LEGAL_TERMS_VERSION,
            privacyAcceptedAt: now,
            privacyVersion: LEGAL_PRIVACY_VERSION,
            fbp: body.marketingConsent && body.fbp ? body.fbp : null,
            fbc: body.marketingConsent && body.fbc ? body.fbc : null,
            metaClientIp,
            metaClientUa,
          },
        })
        await tx.bookingAssignment.create({
          data: {
            bookingId: booking.id,
            staffId: assignedStaffId,
            assignedById: 'system',
            assignedAt: new Date(),
          },
        })
        return booking
      }
      catch (e: any) {
        // AUDIT P3-11: retry only a bookingNumber collision. Any other unique
        // violation (e.g. idempotencyKey) must surface immediately.
        const target = Array.isArray(e?.meta?.target)
          ? e.meta.target.join(',')
          : String(e?.meta?.target || '')
        const isBookingNumberCollision = e?.code === 'P2002' && target.includes('bookingNumber')
        if (!isBookingNumberCollision || attempt === 2) throw e
      }
    }
    throw createError({ statusCode: 500, statusMessage: 'Could not create booking' })
  })

  // Confirmation side effects (previously fired by payment confirmation).
  const dtSalon = new Date(created.startsAt).toLocaleString('en-US', {
    timeZone: tz,
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
  const marketingDelivery = dispatchBookingMarketingEvent('BookingConfirmed', created.id)
    .catch(() => ({ sent: 0, failed: 0 }))

  await notifyAdmins({
    type: 'new_booking',
    relatedEntityId: created.id,
    url: `/admin/bookings/${created.id}`,
    titleEn: `New booking (${created.bookingNumber})`,
    titleAr: `حجز جديد (${created.bookingNumber})`,
    bodyEn: `${service.name} · ${dtSalon}`,
    bodyAr: `${service.name} · ${dtSalon}`,
  })
  await notifyUser(assignedStaffIdOf(created), {
    type: 'booking_assigned',
    relatedEntityId: created.id,
    url: '/admin/appointments?tab=my-bookings',
    titleEn: `New booking assigned (${created.bookingNumber})`,
    titleAr: `تم تعيين حجز جديد لك (${created.bookingNumber})`,
    bodyEn: `${service.name} · ${dtSalon}`,
    bodyAr: `${service.name} · ${dtSalon}`,
  })
  await queueBookingMail(created.id, 'booking_confirmed')
  await marketingDelivery

  return {
    token: (created as any).publicToken,
    bookingNumber: created.bookingNumber,
    startsAt: created.startsAt,
    status: created.status,
    assignedStaffId: (created as any).assignedStaffId ?? null,
    staffChoice,
    created: true,
  }
})

function assignedStaffIdOf(booking: unknown): string {
  const staffId = (booking as { assignedStaffId?: string | null })?.assignedStaffId
  if (!staffId) throw createError({ statusCode: 500, statusMessage: 'Booking has no assigned staff member' })
  return staffId
}
