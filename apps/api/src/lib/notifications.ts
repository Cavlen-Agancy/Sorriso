import type { NotificationType } from '@prisma/client'
import { prisma } from './prisma.js'

type Db = Pick<typeof prisma, 'notification'>

export interface NotificationInput {
  type: NotificationType
  title: string
  body: string
  entityType?: string
  entityId?: string
}

export async function createNotification(db: Db, input: NotificationInput) {
  return db.notification.create({
    data: {
      type: input.type,
      title: input.title,
      body: input.body,
      entityType: input.entityType ?? null,
      entityId: input.entityId ?? null,
    },
  })
}
