import { requireAuth } from '../../../utils/auth'
import { NOTIFICATION_PERMISSION } from '../../../utils/admin-notifications'

// Lightweight badge endpoint for the admin header.
//
// The header bells only need a number to render their badge. Loading the full
// lists (notifications + activity + inbox) on every page load cost three
// requests before the page was usable. This endpoint answers with counts only;
// the bells fetch their rows when the user opens them.
export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)

  // Same permission filtering the notifications list applies: a user only
  // sees notification types their permissions cover.
  const allowedTypes = Object.entries(NOTIFICATION_PERMISSION)
    .filter(([, permission]) => {
      const perms = Array.isArray(permission) ? permission : [permission]
      return user.isSuper || perms.some(p => user.permissions.includes(p))
    })
    .map(([type]) => type)

  const notifications = allowedTypes.length
    ? await prisma.adminNotification.count({
        where: {
          adminUserId: user.userId,
          type: { in: allowedTypes },
          isRead: false,
        },
      })
    : 0

  return { notifications }
})
