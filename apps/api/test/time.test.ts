import './env.js'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  toZonedDateString,
  toZonedTimeString,
  zonedDayOfWeek,
  zonedToUtc,
  timeToMinutes,
  minutesToTime,
  zonedMonthRange,
} from '../src/lib/time.js'

test('converts clinic wall clock to UTC (Cairo, winter = UTC+2)', () => {
  const date = zonedToUtc('2026-01-15', '10:00')
  assert.equal(date.toISOString(), '2026-01-15T08:00:00.000Z')
})

test('converts clinic wall clock to UTC in summer time (UTC+3)', () => {
  const date = zonedToUtc('2026-07-15', '10:00')
  assert.equal(date.toISOString(), '2026-07-15T07:00:00.000Z')
})

test('round-trips a date and time through the clinic timezone', () => {
  const date = zonedToUtc('2026-03-10', '14:45')
  assert.equal(toZonedDateString(date), '2026-03-10')
  assert.equal(toZonedTimeString(date), '14:45')
})

test('day of week is evaluated in the clinic timezone', () => {
  const lateNight = zonedToUtc('2026-12-22', '23:30')
  assert.equal(zonedDayOfWeek(lateNight), 2) // Tuesday
})

test('month range covers exactly one clinic month', () => {
  const { start, end } = zonedMonthRange('2026-02')
  assert.equal(toZonedDateString(start), '2026-02-01')
  assert.equal(toZonedDateString(new Date(end.getTime() - 1000)), '2026-02-28')
})

test('minute helpers round-trip', () => {
  assert.equal(timeToMinutes('09:05'), 545)
  assert.equal(minutesToTime(545), '09:05')
})
