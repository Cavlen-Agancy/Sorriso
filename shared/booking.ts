// Salon booking domain constants.
// Single source of truth for section/status value sets used by zod schemas
// (server/utils/validate.ts) and UI code. Status columns are Strings —
// endpoints must validate against these, never accept free-form strings.

export const SERVICE_SECTIONS = ['DAMEN', 'HERREN', 'KINDER', 'KOSMETIK'] as const
export type ServiceSection = (typeof SERVICE_SECTIONS)[number]

export const BOOKING_STATUSES = ['UNASSIGNED', 'ASSIGNED', 'CANCELLED', 'COMPLETED'] as const
export type BookingStatus = (typeof BOOKING_STATUSES)[number]

// AUDIT P3-05: legacy terminal state. Older rows may still contain it, so
// queries keep treating it as closed, but no code path writes it anymore.
export const LEGACY_TERMINAL_BOOKING_STATUSES = ['CANCELLED_BY_STAFF'] as const

/** True when the booking is closed and must not be mutated back to active. */
export function isTerminalBookingStatus(status: string): boolean {
  return status === 'CANCELLED' || status === 'COMPLETED'
    || (LEGACY_TERMINAL_BOOKING_STATUSES as readonly string[]).includes(status)
}

export const CANCELLED_BY = ['CUSTOMER', 'ADMIN', 'STAFF', 'SYSTEM'] as const

export const STAFF_CHOICES = ['SPECIFIC', 'ANY'] as const
export type StaffChoice = (typeof STAFF_CHOICES)[number]

export const BOOKING_SOURCES = ['ONLINE', 'WALK_IN', 'WHATSAPP', 'PHONE'] as const
export type BookingSource = (typeof BOOKING_SOURCES)[number]

export const BOOKING_MIN_LEAD_MIN_DEFAULT = 120

export const ADMIN_ROLES = ['ADMIN', 'MANAGER', 'STAFF'] as const
export type AdminRole = (typeof ADMIN_ROLES)[number]

export const BOOKING_SLOT_STEP_MIN_DEFAULT = 15
export const SERVICE_DURATION_MIN_DEFAULT = 30
export const BOOKING_HORIZON_DAYS_DEFAULT = 60

/**
 * Normalize phone number to international format for wa.me links.
 * Strips formatting, converts a 00 prefix, and rewrites a national leading 0 to the Egypt code 20.
 * E.g. "010 1234 5678" -> "201012345678"
 *      "+20-100-123-4567" -> "201001234567"
 *      "0020 100 123" -> "20100123"
 */
export function normalizePhoneForWa(phone: string): string {
  let cleaned = (phone || '').replace(/\D/g, '')
  if (cleaned.startsWith('00')) {
    cleaned = cleaned.slice(2)
  }
  else if (cleaned.startsWith('0')) {
    cleaned = `20${cleaned.slice(1)}`
  }
  return cleaned
}

export function waLink(phone: string): string {
  const norm = normalizePhoneForWa(phone)
  return norm ? `https://wa.me/${norm}` : ''
}

/** Check if slot [slotStartMs, slotEndMs) overlaps any busy interval. */
export function isStaffOverlapping(
  slotStartMs: number,
  slotEndMs: number,
  busy: { start: number, end: number }[],
): boolean {
  return busy.some(b => slotStartMs < b.end && b.start < slotEndMs)
}

/**
 * Validate booking lifecycle status transition.
 * Rules:
 * - Target ASSIGNED: allowed from UNASSIGNED (assign) or ASSIGNED (reassign).
 * - Target UNASSIGNED: allowed from ASSIGNED (staff cancel).
 * - Target COMPLETED: allowed from ASSIGNED.
 * - Target CANCELLED: allowed from UNASSIGNED or ASSIGNED.
 * - CANCELLED_BY_STAFF is a legacy-only state and is never a target.
 * The optional third argument is ignored legacy context kept for compatibility.
 */
export function isStatusTransitionAllowed(
  fromStatus: string,
  toStatus: string,
  _legacyCtx?: unknown,
): boolean {
  if (isTerminalBookingStatus(fromStatus)) return false
  if (toStatus === 'ASSIGNED') {
    return fromStatus === 'UNASSIGNED' || fromStatus === 'ASSIGNED'
  }
  if (toStatus === 'UNASSIGNED') {
    return fromStatus === 'ASSIGNED'
  }
  if (toStatus === 'COMPLETED') {
    return fromStatus === 'ASSIGNED'
  }
  if (toStatus === 'CANCELLED') {
    return fromStatus === 'UNASSIGNED' || fromStatus === 'ASSIGNED'
  }
  return false
}
