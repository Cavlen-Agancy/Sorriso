// Customer mail templates (English only).
// No sensitive data in any template: no financial details, only the booking
// reference. Self-service links carry the unguessable manageToken.

export type CustomerLocale = 'en'

/** All customer mail is English. Kept as a normalizer for stored booking rows. */
export function toCustomerLocale(_v: unknown): CustomerLocale {
  return 'en'
}

export interface BookingMailContext {
  customerName: string
  serviceName: string
  startsAt: Date
  staffName?: string | null
  bookingNumber: string
  manageUrl?: string | null
  studioName?: string | null
  studioAddress?: string | null
  /** Salon timezone from settings; falls back to Europe/Berlin. */
  timeZone?: string | null
  extra?: string | null
}

export interface BuiltMail {
  subject: string
  text: string
  html: string
}

function fmtDate(d: Date, timeZone?: string | null): string {
  return d.toLocaleString('en-US', {
    timeZone: timeZone || 'Europe/Berlin',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function wrapHtml(lines: string[]): string {
  const body = lines.map(l => `<p style="margin:0 0 8px">${l}</p>`).join('')
  return `<!doctype html><html lang="en"><body style="font-family:sans-serif;max-width:560px">${body}</body></html>`
}

function lines(ctx: BookingMailContext, intro: string, outro: string): { text: string, html: string } {
  const L: string[] = [
    `Hello ${ctx.customerName}!`,
    '',
    intro,
    '',
    `Service: ${ctx.serviceName}`,
    `Appointment: ${fmtDate(ctx.startsAt, ctx.timeZone)}`,
    ...(ctx.staffName ? [`Provider: ${ctx.staffName}`] : []),
    `Booking reference: ${ctx.bookingNumber}`,
    ...(ctx.studioAddress ? [`Address: ${ctx.studioAddress}`] : []),
    ...(ctx.manageUrl ? ['', `Manage booking: ${ctx.manageUrl}`] : []),
    ...(ctx.extra ? ['', ctx.extra] : []),
    '',
    outro,
    '',
    ctx.studioName || 'Sorriso Dental Clinics',
  ]
  return { text: L.join('\n'), html: wrapHtml(L.filter(Boolean)) }
}

export function bookingConfirmedMail(_locale: CustomerLocale, ctx: BookingMailContext): BuiltMail {
  const subject = `Appointment confirmed: ${ctx.serviceName} on ${fmtDate(ctx.startsAt, ctx.timeZone)}`
  const intro = 'Your appointment is confirmed.'
  const outro = 'Please arrive on time. If you have questions, simply reply to this email.'
  const { text, html } = lines(ctx, intro, outro)
  return { subject, text, html }
}

export function bookingChangedMail(_locale: CustomerLocale, ctx: BookingMailContext): BuiltMail {
  const subject = `Appointment update: ${ctx.serviceName} (${ctx.bookingNumber})`
  const intro = 'Your appointment has been updated. Here are the new details:'
  const outro = 'If the new time does not suit you, please contact us.'
  const { text, html } = lines(ctx, intro, outro)
  return { subject, text, html }
}

export function bookingCancelledMail(_locale: CustomerLocale, ctx: BookingMailContext): BuiltMail {
  const subject = `Appointment cancelled (${ctx.bookingNumber})`
  const intro = 'Your appointment has been cancelled.'
  const { text, html } = lines(ctx, intro, 'We look forward to your next booking.')
  return { subject, text, html }
}

export function reminderMail(_locale: CustomerLocale, ctx: BookingMailContext): BuiltMail {
  const subject = `Reminder: your upcoming appointment — ${ctx.serviceName}`
  const intro = 'As a reminder: your appointment is coming up soon.'
  const outro = 'Please arrive on time.'
  const { text, html } = lines(ctx, intro, outro)
  return { subject, text, html }
}

/** Minimal VEVENT calendar file (no dependency). Times in UTC. */
export function buildBookingIcs(input: {
  uid: string
  startsAt: Date
  durationMin: number
  summary: string
  description?: string
  address?: string | null
}): string {
  const stamp = (d: Date): string => d.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z'
  const esc = (s: string): string => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n')
  const end = new Date(input.startsAt.getTime() + input.durationMin * 60000)
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Sorriso Dental Clinics//Booking//EN',
    'BEGIN:VEVENT',
    `UID:${esc(input.uid)}`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(input.startsAt)}`,
    `DTEND:${stamp(end)}`,
    `SUMMARY:${esc(input.summary)}`,
    ...(input.description ? [`DESCRIPTION:${esc(input.description)}`] : []),
    ...(input.address ? [`LOCATION:${esc(input.address)}`] : []),
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n')
}
