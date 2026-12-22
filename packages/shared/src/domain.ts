export const APPOINTMENT_STATUSES = [
  'PENDING',
  'CONFIRMED',
  'REJECTED',
  'CANCELLED',
  'COMPLETED',
  'NO_SHOW',
] as const

export type AppointmentStatus = (typeof APPOINTMENT_STATUSES)[number]

/** Statuses that occupy a slot and therefore block a new booking. */
export const BLOCKING_STATUSES: AppointmentStatus[] = ['PENDING', 'CONFIRMED']

export const TRACKING_PROVIDERS = ['META_PIXEL', 'GA4', 'GOOGLE_ADS', 'TIKTOK_PIXEL'] as const
export type TrackingProvider = (typeof TRACKING_PROVIDERS)[number]

export const TRACKING_PROVIDER_LABELS: Record<TrackingProvider, string> = {
  META_PIXEL: 'Meta Pixel',
  GA4: 'Google Analytics 4',
  GOOGLE_ADS: 'Google Ads',
  TIKTOK_PIXEL: 'TikTok Pixel',
}

/** Analytics events the site is allowed to emit. No patient data in any of them. */
export const TRACKING_EVENTS = ['PageView', 'ViewService', 'BookingStarted', 'BookingSubmitted'] as const
export type TrackingEvent = (typeof TRACKING_EVENTS)[number]

export const NOTIFICATION_TYPES = [
  'BOOKING_NEW',
  'APPOINTMENT_UPDATED',
  'APPOINTMENT_STATUS',
  'ADMIN_ACTION',
] as const
export type NotificationType = (typeof NOTIFICATION_TYPES)[number]

export type Locale = 'ar' | 'en'
export const LOCALES: Locale[] = ['ar', 'en']
