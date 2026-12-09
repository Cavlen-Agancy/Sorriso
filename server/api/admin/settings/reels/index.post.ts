import { defineEventHandler, readMultipartFormData, createError } from 'h3'
import { requirePermission } from '../../../../utils/auth'
import { prisma } from '../../../../utils/prisma'
import { logAudit } from '../../../../utils/audit'
import { saveHomeVideo, saveReelPoster } from '../../../../utils/storage'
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

  const videoPath = await saveHomeVideo(videoPart.data, 'reel')
  const posterPath = posterPart ? await saveReelPoster(posterPart.data) : null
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
    details: 'Home reel uploaded',
    user: actor,
  })

  return { success: true, reel }
})
