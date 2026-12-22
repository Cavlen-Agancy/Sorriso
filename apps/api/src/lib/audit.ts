import type { Prisma } from '@prisma/client'
import { prisma } from './prisma.js'

export interface AuditEntry {
  userId?: string | null
  action: string
  entityType: string
  entityId?: string | null
  previous?: Prisma.InputJsonValue | null
  next?: Prisma.InputJsonValue | null
  ip?: string | null
  userAgent?: string | null
}

type Db = Pick<typeof prisma, 'auditLog'>

export async function writeAudit(db: Db, entry: AuditEntry): Promise<void> {
  await db.auditLog.create({
    data: {
      userId: entry.userId ?? null,
      action: entry.action,
      entityType: entry.entityType,
      entityId: entry.entityId ?? null,
      previous: entry.previous ?? undefined,
      next: entry.next ?? undefined,
      ip: entry.ip ?? null,
      userAgent: entry.userAgent ?? null,
    },
  })
}
