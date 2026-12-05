import assert from 'node:assert/strict'
import test from 'node:test'

import {
  DEFAULT_SALON_TIMEZONE,
  addDaysToDayStr,
  formatDateBerlin,
  formatDateInZone,
  formatDateTime,
  formatTimeBerlin,
  formatTimeInZone,
  intlLocale,
  todayBerlinISO,
  todayInZone,
} from '../app/utils/format.ts'

const BERLIN = 'Europe/Berlin'

test('intlLocale maps app locales and falls back to English', () => {
  assert.equal(intlLocale('en'), 'en-US')
  assert.equal(intlLocale('ar'), 'ar-EG')
  assert.equal(intlLocale('fr'), 'en-US')
  assert.equal(intlLocale(undefined), 'en-US')
})

test('formatDateInZone uses the provided salon timezone', () => {
  const instant = new Date('2026-01-15T23:30:00Z')
  assert.equal(formatDateInZone(instant, BERLIN, undefined, 'en-US'), '01/16/2026')
  assert.equal(formatDateInZone(instant, 'UTC', undefined, 'en-US'), '01/15/2026')
  assert.equal(formatDateInZone('not-a-date', BERLIN), '')
})

test('formatTimeInZone formats HH:mm in the salon timezone', () => {
  const instant = new Date('2026-01-15T23:30:00Z')
  assert.equal(formatTimeInZone(instant, BERLIN), '00:30')
  assert.equal(formatTimeInZone(instant, 'UTC'), '23:30')
})

test('formatDateTime includes weekday and wall time', () => {
  const rendered = formatDateTime(new Date('2026-01-15T23:30:00Z'), 'en-US', BERLIN)
  assert.equal(rendered, 'Friday, January 16 at 12:30 AM')
})

test('legacy Berlin aliases stay in sync with the zone-aware helpers', () => {
  const instant = new Date('2026-01-15T23:30:00Z')
  assert.equal(formatDateBerlin(instant), formatDateInZone(instant, DEFAULT_SALON_TIMEZONE))
  assert.equal(formatTimeBerlin(instant), formatTimeInZone(instant, DEFAULT_SALON_TIMEZONE))
})

test('todayInZone returns the wall calendar date, not the UTC date', () => {
  const instant = new Date('2026-01-15T23:30:00Z')
  assert.equal(todayInZone(BERLIN, instant), '2026-01-16')
  assert.equal(todayInZone('UTC', instant), '2026-01-15')
  assert.equal(todayBerlinISO(instant), '2026-01-16')
})

test('addDaysToDayStr handles month, year and DST boundaries', () => {
  assert.equal(addDaysToDayStr('2026-10-28', 1), '2026-10-29')
  assert.equal(addDaysToDayStr('2026-03-28', 1), '2026-03-29') // DST start
  assert.equal(addDaysToDayStr('2026-10-24', 1), '2026-10-25') // DST end
  assert.equal(addDaysToDayStr('2026-12-31', 1), '2027-01-01')
  assert.equal(addDaysToDayStr('2026-01-01', -1), '2025-12-31')
  assert.equal(addDaysToDayStr('nope', 1), 'nope')
})
