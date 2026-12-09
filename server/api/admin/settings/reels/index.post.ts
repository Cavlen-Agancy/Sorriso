import { defineEventHandler, readMultipartFormData, createError } from 'h3'
import { requirePermission } from '../../../../utils/auth'
import { prisma } from '../../../../utils/prisma'
import { logAudit } from '../../../../utils/audit'
import { saveHomeVideo } from '../../../../utils/storage'
import { MAX_REELS, cleanTitle } from '../../../../utils/home-media'

// Add one reel: a short vertical video with an optional poster and captions.
export default defineEventHandler(async (event) => {
  const actor = await requirePermission(event, 'settings.business')
  const formData = await readMultipartFormData(event)
  const parts = formData || []
  const videoPart = parts.find(p => p.name === 'video' && p.data?.length)
  const posterPart = parts.find(p => p.name === 'poster' && p.data?.length)
  const field = (name: string) => {
    const part = parts.find(p => p.name === name)
    return part ? part.data.toString('utf8') : null
  }
  if (!videoPart) throw createError({ statusCode: 400, statusMessage: 'No video provided' })

  const count = await prisma.homeReel.count()
  if (count >= MAX_REELS) {
    throw createError({ statusCode: 400, statusMessage: `Maximum ${MAX_REELS} reels allowed` })
  }

  const saved = await saveHomeVideo(videoPart.data, 'reel', posterPart?.data ?? null)
  const videoPath = saved.videoPath
  const posterPath = saved.posterPath
  const maxSort = await prisma.homeReel.aggregate({ _max: { sortOrder: true } })

  const reel = await prisma.homeReel.create({
    data: {
      videoPath,
      posterPath,
      titleAr: cleanTitle(field('titleAr')),
      titleEn: cleanTitle(field('titleEn')),
      sortOrder: (maxSort._max.sortOrder ?? -1) + 1,
    },
  })

  await logAudit({
    entityType: 'hero-slide',
    entityId: reel.id,
    entityName: videoPath,
    action: 'created',
    details: `Home reel uploaded (${Math.round(saved.before.bytes / 1024)}KB ${saved.before.width}x${saved.before.height} -> ${Math.round(saved.after.bytes / 1024)}KB ${saved.after.width}x${saved.after.height})`,
    user: actor,
  })

  return { success: true, reel }
})
