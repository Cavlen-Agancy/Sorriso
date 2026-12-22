import type { NextFunction, Request, Response } from 'express'
import { env } from '../config/env.js'
import { forbidden } from '../http/errors.js'

/**
 * CSRF defence for cookie-authenticated requests: a state-changing request
 * must come from one of the configured web origins.
 */
export function originCheck(req: Request, _res: Response, next: NextFunction): void {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next()
  const origin = req.get('origin')
  // Public endpoints called from the same site or by tooling without an Origin
  // header are allowed; the cookie session is what needs protection.
  if (!origin) return next()
  if (env.webOrigin.includes(origin)) return next()
  return next(forbidden('Request origin is not allowed'))
}
