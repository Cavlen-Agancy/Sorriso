import type { NextFunction, Request, Response } from 'express'
import { Prisma } from '@prisma/client'
import { ZodError } from 'zod'
import { env } from '../config/env.js'
import { AppError } from '../http/errors.js'

export function notFoundHandler(_req: Request, res: Response): void {
  res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Endpoint not found' } })
}

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof AppError) {
    res.status(err.status).json({ error: { code: err.code, message: err.message, details: err.details } })
    return
  }

  if (err instanceof ZodError) {
    res.status(422).json({
      error: { code: 'VALIDATION_ERROR', message: 'Some fields are invalid', details: err.issues },
    })
    return
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      res.status(409).json({ error: { code: 'DUPLICATE', message: 'This record already exists' } })
      return
    }
    if (err.code === 'P2003') {
      res.status(409).json({ error: { code: 'IN_USE', message: 'This record is referenced by other data' } })
      return
    }
    if (err.code === 'P2025') {
      res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Record not found' } })
      return
    }
  }

  // Postgres exclusion constraint: two appointments tried to occupy the same slot.
  const message = err instanceof Error ? err.message : String(err)
  if (message.includes('appointment_no_overlap') || message.includes('23P01')) {
    res.status(409).json({
      error: { code: 'SLOT_TAKEN', message: 'This time slot has just been taken. Please pick another one.' },
    })
    return
  }

  if (env.nodeEnv !== 'test') {
    console.error('[api] unhandled error', err)
  }
  res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Something went wrong' } })
}
