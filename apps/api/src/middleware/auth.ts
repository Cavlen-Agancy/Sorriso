import type { NextFunction, Request, Response } from 'express'
import type { PermissionCode } from '@sorriso/shared'
import { env } from '../config/env.js'
import { resolveSession, type SessionUser } from '../lib/auth.js'
import { forbidden, unauthorized } from '../http/errors.js'

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: SessionUser
      sessionToken?: string
    }
  }
}

export async function attachUser(req: Request, _res: Response, next: NextFunction): Promise<void> {
  const token = req.cookies?.[env.sessionCookie]
  if (typeof token === 'string' && token.length > 0) {
    const user = await resolveSession(token)
    if (user) {
      req.user = user
      req.sessionToken = token
    }
  }
  next()
}

export function requireAuth(req: Request, _res: Response, next: NextFunction): void {
  if (!req.user) return next(unauthorized())
  next()
}

export function requirePermission(...codes: PermissionCode[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) return next(unauthorized())
    const missing = codes.filter((code) => !req.user!.permissions.includes(code))
    if (missing.length > 0) {
      return next(forbidden(`Missing permission: ${missing.join(', ')}`))
    }
    next()
  }
}

export function hasPermission(user: SessionUser | undefined, code: PermissionCode): boolean {
  return Boolean(user?.permissions.includes(code))
}
