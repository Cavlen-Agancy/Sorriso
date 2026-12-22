import { randomBytes } from 'node:crypto'

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

/** Human-friendly booking reference, e.g. SR-7K4P2Q. */
export function generateBookingReference(): string {
  const bytes = randomBytes(6)
  let out = ''
  for (const byte of bytes) out += ALPHABET[byte % ALPHABET.length]
  return `SR-${out}`
}
