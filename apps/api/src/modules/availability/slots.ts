/**
 * Pure slot maths. All values are minute offsets from the start of the clinic
 * day, which keeps the logic independent of timezones and easy to test.
 */
export interface SlotComputationInput {
  openMinute: number
  closeMinute: number
  durationMinutes: number
  stepMinutes: number
  /** Break windows, [start, end) in minutes. */
  breaks: Array<[number, number]>
  /** Existing blocking appointments, [start, end) in minutes. */
  busy: Array<[number, number]>
  /** Closed periods (holidays/temporary closures) intersecting the day. */
  closed: Array<[number, number]>
  /** Earliest minute a slot may start (now + lead time). Use -Infinity to ignore. */
  minStartMinute?: number
}

export interface Slot {
  startMinute: number
  endMinute: number
}

function overlaps(aStart: number, aEnd: number, bStart: number, bEnd: number): boolean {
  return aStart < bEnd && bStart < aEnd
}

export function computeSlots(input: SlotComputationInput): Slot[] {
  const { openMinute, closeMinute, durationMinutes, stepMinutes } = input
  const minStart = input.minStartMinute ?? Number.NEGATIVE_INFINITY
  const slots: Slot[] = []
  if (durationMinutes <= 0 || stepMinutes <= 0 || closeMinute <= openMinute) return slots

  for (let start = openMinute; start + durationMinutes <= closeMinute; start += stepMinutes) {
    const end = start + durationMinutes
    if (start < minStart) continue
    if (input.breaks.some(([b0, b1]) => overlaps(start, end, b0, b1))) continue
    if (input.busy.some(([b0, b1]) => overlaps(start, end, b0, b1))) continue
    if (input.closed.some(([b0, b1]) => overlaps(start, end, b0, b1))) continue
    slots.push({ startMinute: start, endMinute: end })
  }
  return slots
}

/** True when [start,end) overlaps nothing blocking. */
export function isFree(
  startMinute: number,
  endMinute: number,
  ranges: Array<[number, number]>,
): boolean {
  return !ranges.some(([b0, b1]) => overlaps(startMinute, endMinute, b0, b1))
}
