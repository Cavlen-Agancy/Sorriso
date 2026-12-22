import { Router } from 'express'
import { z } from 'zod'
import rateLimit from 'express-rate-limit'
import { loginSchema } from '@sorriso/shared'
import { prisma } from '../../lib/prisma.js'
import { env } from '../../config/env.js'
import { createSession, revokeSession, sessionCookieOptions, verifyPassword } from '../../lib/auth.js'
import { asyncHandler } from '../../http/async-handler.js'
import { ok } from '../../http/respond.js'
import { parseInput } from '../../http/validate.js'
import { unauthorized } from '../../http/errors.js'
import { requireAuth } from '../../middleware/auth.js'
import { writeAudit } from '../../lib/audit.js'

export const authRouter = Router()

const loginLimiter = rateLimit({
  windowMs: 15 * 60_000,
  limit: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: { code: 'RATE_LIMITED', message: 'Too many login attempts. Try again in 15 minutes.' } },
})

authRouter.post(
  '/login',
  loginLimiter,
  asyncHandler(async (req, res) => {
    const input = parseInput(loginSchema, req.body)
    const user = await prisma.user.findUnique({
      where: { email: input.email },
      include: { role: { include: { permissions: { include: { permission: true } } } } },
    })

    const valid = user ? await verifyPassword(input.password, user.passwordHash) : false
    if (!user || !valid || !user.isActive || user.deletedAt) {
      throw unauthorized('Email or password is incorrect')
    }

    const { token } = await createSession(user.id, req.ip, req.get('user-agent') ?? undefined)
    await prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } })
    await writeAudit(prisma, {
      userId: user.id,
      action: 'AUTH_LOGIN',
      entityType: 'User',
      entityId: user.id,
      ip: req.ip,
      userAgent: req.get('user-agent') ?? null,
    })

    res.cookie(env.sessionCookie, token, sessionCookieOptions())
    return ok(res, {
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        roleName: user.role.name,
        locale: user.locale,
        permissions: user.role.permissions.map((p) => p.permission.code),
      },
    })
  }),
)

authRouter.post(
  '/logout',
  asyncHandler(async (req, res) => {
    if (req.sessionToken) await revokeSession(req.sessionToken)
    res.clearCookie(env.sessionCookie, { ...sessionCookieOptions(), maxAge: undefined })
    return ok(res, { success: true })
  }),
)

authRouter.get(
  '/me',
  requireAuth,
  asyncHandler(async (req, res) => {
    return ok(res, { user: req.user })
  }),
)

/** The staff member's own interface preference; it is stored on the user, so it
 *  follows them to any browser instead of living in one device's storage. */
authRouter.patch(
  '/me',
  requireAuth,
  asyncHandler(async (req, res) => {
    const input = parseInput(z.object({ locale: z.enum(['ar', 'en']) }), req.body)
    const user = await prisma.user.update({ where: { id: req.user!.id }, data: { locale: input.locale } })
    await writeAudit(prisma, {
      userId: req.user!.id,
      action: 'AUTH_PREFERENCES_UPDATED',
      entityType: 'User',
      entityId: req.user!.id,
      ip: req.ip,
      userAgent: req.get('user-agent') ?? null,
      next: { locale: input.locale },
    })
    return ok(res, { user: { ...req.user, locale: user.locale } })
  }),
)
