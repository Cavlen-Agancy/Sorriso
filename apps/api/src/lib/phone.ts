/**
 * Normalises an Egyptian-style phone number to digits only, keeping the
 * country code. Used for patient de-duplication and search, never displayed.
 */
export function normalizePhone(input: string): string {
  const digits = input.replace(/[^\d+]/g, '')
  if (digits.startsWith('+')) return digits.slice(1)
  if (digits.startsWith('00')) return digits.slice(2)
  if (digits.startsWith('0')) return `20${digits.slice(1)}`
  return digits
}
