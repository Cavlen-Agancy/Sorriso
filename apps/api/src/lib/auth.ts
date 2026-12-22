import { createHash, randomBytes } from 'node:crypto'
import bcrypt from 'bcryptjs'
import type { CookieOptions } from 'express'
import { env } from '../config/env.js'
import { prisma } from './prisma.js'

export const BCRYPT_ROUNDS = 12

export function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, BCRYPT_ROUNDS)
}

export function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash)
}

export function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex')
}

export interface SessionUser {
  id: string
  email: string
  fullName: string
  roleId: string
  roleName: string
  isOwner: boolean
  locale: string
  permissions: string[]
}

export async function createSession(userId: string, ip?: string, userAgent?: string) {
  const token = randomBytes(32).toString('base64url')
  const expiresAt = new Date(Date.now() + env.sessionTtlHours * 3_600_000)
  await prisma.session.create({
    data: { tokenHash: hashToken(token), userId, expiresAt, ip: ip ?? null, userAgent: userAgent?.slice(0, 300) ?? null },
  })
  return { token, expiresAt }
}

export async function resolveSession(token: string): Promise<SessionUser | null> {
  const session = await prisma.session.findUnique({
    where: { tokenHash: hashToken(token) },
    include: { user: { include: { role: { include: { permissions: { include: { permission: true } } } } } } },
  })
  if (!session) return null
  if (session.revokedAt || session.expiresAt.getTime() < Date.now()) return null
  const { user } = session
  if (!user.isActive || user.deletedAt) return null
  return {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    roleId: user.roleId,
    roleName: user.role.name,
    isOwner: user.role.name === 'OWNER',
    locale: user.locale,
    permissions: user.role.permissions.map((rp) => rp.permission.code),
  }
}

export async function revokeSession(token: string): Promise<void> {
  await prisma.session.updateMany({
    where: { tokenHash: hashToken(token), revokedAt: null },
    data: { revokedAt: new Date() },
  })
}

export function sessionCookieOptions(): CookieOptions {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.cookieSecure,
    path: '/',
    maxAge: env.sessionTtlHours * 3_600_000,
  }
}
