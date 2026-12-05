// Booking identifiers and non-sensitive operational settings.
// Booking confirmation is immediate: there is no payment step, no hold and
// no gateway. Amounts, currencies and provider references are gone.

import { getSiteSettings } from './site-settings.ts'

export interface BookingSettings {
  slotStepMin: number
  timezone: string
  bookingMinLeadMin: number
  cancellationWindowHours: number
}

export async function getBookingSettings(): Promise<BookingSettings> {
  const s = await getSiteSettings()
  return {
    slotStepMin: s?.slotStepMin ?? 15,
    timezone: s?.timezone || 'Europe/Berlin',
    bookingMinLeadMin: (s as any)?.bookingMinLeadMin ?? 120,
    cancellationWindowHours: (s as any)?.cancellationWindowHours ?? 24,
  }
}

export function newBookingNumber(): string {
  const d = new Date()
  const ymd = `${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, '0')}${String(d.getUTCDate()).padStart(2, '0')}`
  const rand = cryptoRandom(3).toUpperCase()
  return `BK-${ymd}-${rand}`
}

export function newPublicToken(): string {
  return cryptoRandom(16)
}

export function newIdempotencyKey(): string {
  return cryptoRandom(16)
}

export function cryptoRandom(bytes: number): string {
  // WebCrypto is available in Node and all Nitro runtimes.
  const buf = new Uint8Array(bytes)
  globalThis.crypto.getRandomValues(buf)
  return Array.from(buf).map(b => b.toString(16).padStart(2, '0')).join('')
}
