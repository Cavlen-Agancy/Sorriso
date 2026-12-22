import { test } from 'node:test'
import assert from 'node:assert/strict'
import { computeSlots, isFree } from '../src/modules/availability/slots.js'

const base = {
  openMinute: 600,
  closeMinute: 720,
  durationMinutes: 30,
  stepMinutes: 15,
  breaks: [] as Array<[number, number]>,
  busy: [] as Array<[number, number]>,
  closed: [] as Array<[number, number]>,
}

test('generates slots until the closing time minus the duration', () => {
  const slots = computeSlots(base)
  assert.equal(slots[0].startMinute, 600)
  assert.equal(slots.at(-1)!.endMinute, 720)
  assert.ok(slots.every((s) => s.endMinute <= 720))
})

test('skips slots that overlap a break', () => {
  const slots = computeSlots({ ...base, breaks: [[660, 690]] })
  assert.ok(!slots.some((s) => s.startMinute === 645))
  assert.ok(slots.some((s) => s.startMinute === 630))
  assert.ok(slots.some((s) => s.startMinute === 690))
})

test('skips slots that overlap an existing appointment', () => {
  const slots = computeSlots({ ...base, busy: [[600, 630]] })
  assert.ok(!slots.some((s) => s.startMinute === 600))
  assert.ok(slots.some((s) => s.startMinute === 630))
})

test('respects the lead time cut-off', () => {
  const slots = computeSlots({ ...base, minStartMinute: 660 })
  assert.equal(slots[0].startMinute, 660)
})

test('returns nothing when the service does not fit', () => {
  const slots = computeSlots({ ...base, durationMinutes: 180 })
  assert.deepEqual(slots, [])
})

test('closed ranges remove every overlapping slot', () => {
  const slots = computeSlots({ ...base, closed: [[600, 720]] })
  assert.deepEqual(slots, [])
})

test('isFree treats touching ranges as free and real overlaps as busy', () => {
  assert.equal(isFree(600, 630, [[630, 660]]), true)
  assert.equal(isFree(630, 660, [[600, 630]]), true)
  assert.equal(isFree(615, 645, [[600, 630]]), false)
  assert.equal(isFree(660, 690, [[600, 630]]), true)
})
