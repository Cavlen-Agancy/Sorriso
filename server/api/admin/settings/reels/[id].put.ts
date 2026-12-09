import { requirePermission } from '../../../../utils/auth'
import { prisma } from '../../../../utils/prisma'
import { logAudit } from '../../../../utils/audit'
import { cleanTitle } from '../../../../utils/home-media'
import { parseBody, reelUpdateSchema } from '../../../../utils/validate'

// Edit a reel's captions / visibility / order.
export default defineEventHandler(async (event) => {
  const actor = await requirePermission(event, 'settings.business')
  const id = getRouterParam(event, 'id') || ''
  const body = await parseBody(event, reelUpdateSchema)
  const existing = await prisma.homeReel.findUnique({ where: { id } })
  if (!existing) throw createError({ statusCode: 404, statusMessage: 'Reel not found' })

  const reel = await prisma.homeReel.update({
    where: { id },
    data: {
      ...(body.titleAr !== undefined ? { titleAr: cleanTitle(body.titleAr) } : {}),
      ...(body.titleEn !== undefined ? { titleEn: cleanTitle(body.titleEn) } : {}),
      ...(body.isActive !== undefined ? { isActive: body.isActive } : {}),
      ...(body.sortOrder !== undefined ? { sortOrder: body.sortOrder } : {}),
    },
  })

  await logAudit({
    entityType: 'hero-slide',
    entityId: reel.id,
    entityName: reel.videoPath,
    action: 'updated',
    details: 'Home reel updated',
    user: actor,
  })

  return { success: true, reel }
})
