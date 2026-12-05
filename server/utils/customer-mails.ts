// Customer mail templates (Arabic and English).
// No sensitive data in any template: only the booking reference. Self-service
// links carry the unguessable manageToken. The language is the booking's locale.

export type CustomerLocale = 'en' | 'ar'

/** Normalize a stored booking locale ("ar", "ar-EG", "en", ...). Unknown = English. */
export function toCustomerLocale(v: unknown): CustomerLocale {
  return typeof v === 'string' && v.trim().toLowerCase().startsWith('ar') ? 'ar' : 'en'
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
  /** Clinic timezone from settings; falls back to Africa/Cairo. */
  timeZone?: string | null
  extra?: string | null
}

export interface BuiltMail {
  subject: string
  text: string
  html: string
}

function fmtDate(d: Date, timeZone: string | null | undefined, locale: CustomerLocale): string {
  return d.toLocaleString(locale === 'ar' ? 'ar-EG' : 'en-US', {
    timeZone: timeZone || 'Africa/Cairo',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

function wrapHtml(lines: string[], locale: CustomerLocale): string {
  const body = lines.map(l => `<p style="margin:0 0 8px">${l}</p>`).join('')
  const dir = locale === 'ar' ? 'rtl' : 'ltr'
  return `<!doctype html><html lang="${locale}" dir="${dir}"><body dir="${dir}" style="font-family:sans-serif;max-width:560px">${body}</body></html>`
}

const LABELS = {
  en: {
    hello: (n: string) => `Hello ${n}!`,
    service: 'Service',
    appointment: 'Appointment',
    provider: 'Doctor / provider',
    reference: 'Booking reference',
    address: 'Address',
    manage: 'Manage booking',
  },
  ar: {
    hello: (n: string) => `أهلاً ${n}،`,
    service: 'الخدمة',
    appointment: 'الموعد',
    provider: 'الطبيب / المختص',
    reference: 'رقم الحجز',
    address: 'العنوان',
    manage: 'إدارة الحجز',
  },
} as const

function lines(locale: CustomerLocale, ctx: BookingMailContext, intro: string, outro: string): { text: string, html: string } {
  const T = LABELS[locale]
  const L: string[] = [
    T.hello(ctx.customerName),
    '',
    intro,
    '',
    `${T.service}: ${ctx.serviceName}`,
    `${T.appointment}: ${fmtDate(ctx.startsAt, ctx.timeZone, locale)}`,
    ...(ctx.staffName ? [`${T.provider}: ${ctx.staffName}`] : []),
    `${T.reference}: ${ctx.bookingNumber}`,
    ...(ctx.studioAddress ? [`${T.address}: ${ctx.studioAddress}`] : []),
    ...(ctx.manageUrl ? ['', `${T.manage}: ${ctx.manageUrl}`] : []),
    ...(ctx.extra ? ['', ctx.extra] : []),
    '',
    outro,
    '',
    ctx.studioName || (locale === 'ar' ? 'عيادات سوريسو' : 'Sorriso Dental Clinics'),
  ]
  // HTML: escape every value (customer name and service names are user data).
  return { text: L.join('\n'), html: wrapHtml(L.filter(Boolean).map(escapeHtml), locale) }
}

export function bookingConfirmedMail(locale: CustomerLocale, ctx: BookingMailContext): BuiltMail {
  const when = fmtDate(ctx.startsAt, ctx.timeZone, locale)
  if (locale === 'ar') {
    const { text, html } = lines(locale, ctx, 'تم تأكيد موعدك.', 'برجاء الحضور في الميعاد. لو عندك أي استفسار، رُدّ على هذا الإيميل.')
    return { subject: `تأكيد الموعد: ${ctx.serviceName} - ${when}`, text, html }
  }
  const { text, html } = lines(locale, ctx, 'Your appointment is confirmed.', 'Please arrive on time. If you have questions, simply reply to this email.')
  return { subject: `Appointment confirmed: ${ctx.serviceName} on ${when}`, text, html }
}

export function bookingChangedMail(locale: CustomerLocale, ctx: BookingMailContext): BuiltMail {
  if (locale === 'ar') {
    const { text, html } = lines(locale, ctx, 'تم تعديل موعدك. دي التفاصيل الجديدة:', 'لو الميعاد الجديد مش مناسب، من فضلك تواصل معنا.')
    return { subject: `تعديل الموعد: ${ctx.serviceName} (${ctx.bookingNumber})`, text, html }
  }
  const { text, html } = lines(locale, ctx, 'Your appointment has been updated. Here are the new details:', 'If the new time does not suit you, please contact us.')
  return { subject: `Appointment update: ${ctx.serviceName} (${ctx.bookingNumber})`, text, html }
}

export function bookingCancelledMail(locale: CustomerLocale, ctx: BookingMailContext): BuiltMail {
  if (locale === 'ar') {
    const { text, html } = lines(locale, ctx, 'تم إلغاء موعدك.', 'نتمنى نشوفك في حجز قادم.')
    return { subject: `تم إلغاء الموعد (${ctx.bookingNumber})`, text, html }
  }
  const { text, html } = lines(locale, ctx, 'Your appointment has been cancelled.', 'We look forward to your next booking.')
  return { subject: `Appointment cancelled (${ctx.bookingNumber})`, text, html }
}

export function reminderMail(locale: CustomerLocale, ctx: BookingMailContext): BuiltMail {
  if (locale === 'ar') {
    const { text, html } = lines(locale, ctx, 'تذكير: موعدك قرب.', 'برجاء الحضور في الميعاد.')
    return { subject: `تذكير بموعدك: ${ctx.serviceName}`, text, html }
  }
  const { text, html } = lines(locale, ctx, 'As a reminder: your appointment is coming up soon.', 'Please arrive on time.')
  return { subject: `Reminder: your upcoming appointment: ${ctx.serviceName}`, text, html }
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
