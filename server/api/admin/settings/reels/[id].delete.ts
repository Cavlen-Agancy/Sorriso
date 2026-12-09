import { requirePermission } from '../../../../utils/auth'
import { prisma } from '../../../../utils/prisma'
import { logAudit } from '../../../../utils/audit'
import { deleteHomeMediaFile } from '../../../../utils/storage'

// Remove a reel and its files.
export default defineEventHandler(async (event) => {
  const actor = await requirePermission(event, 'settings.business')
  const id = getRouterParam(event, 'id') || ''
  const existing = await prisma.homeReel.findUnique({ where: { id } })
  if (!existing) throw createError({ statusCode: 404, statusMessage: 'Reel not found' })

  await prisma.homeReel.delete({ where: { id } })
  await deleteHomeMediaFile(existing.videoPath)
  await deleteHomeMediaFile(existing.posterPath)

  await logAudit({
    entityType: 'hero-slide',
    entityId: id,
    entityName: existing.videoPath,
    action: 'deleted',
    details: 'Home reel deleted',
    user: actor,
  })

  return { success: true }
})
