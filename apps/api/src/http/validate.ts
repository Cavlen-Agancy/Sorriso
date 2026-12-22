import type { ZodType } from 'zod'
import { unprocessable } from './errors.js'

export function parseInput<T>(schema: ZodType<T>, value: unknown): T {
  const result = schema.safeParse(value)
  if (!result.success) {
    throw unprocessable('Some fields are invalid', result.error.issues)
  }
  return result.data
}
