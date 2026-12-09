import { defineEventHandler, readMultipartFormData, createError } from 'h3'
import { requirePermission } from '../../../utils/auth'
import { upsertSiteSettings, getSiteSettings } from '../../../utils/site-settings'
import { logAudit } from '../../../utils/audit'
import { deleteHomeMediaFile, saveHomeVideo, saveReelPoster } from '../../../utils/storage'

// Upload (or replace) the home hero film. An optional poster frame is stored
// alongside it; the previous files are removed only after the new ones are
// saved, so a failed upload never leaves the hero without media.
export default defineEventHandler(async (event) => {
  const actor = await requirePermission(event, 'settings.business')
  const formData = await readMultipartFormData(event)
  const parts = formData || []
  const videoPart = parts.find(p => p.name === 'video' && p.data?.length)
  const posterPart = parts.find(p => p.name === 'poster' && p.data?.length)
  if (!videoPart) throw createError({ statusCode: 400, statusMessage: 'No video provided' })

  const before = await getSiteSettings()
  const videoPath = await saveHomeVideo(videoPart.data, 'hero')
  const posterPath = posterPart ? await saveReelPoster(posterPart.data) : before?.heroVideoPosterPath ?? null

  await upsertSiteSettings({ heroVideoPath: videoPath, heroVideoPosterPath: posterPath })

  if (before?.heroVideoPath && before.heroVideoPath !== videoPath) {
    await deleteHomeMediaFile(before.heroVideoPath)
  }
  if (before?.heroVideoPosterPath && before.heroVideoPosterPath !== posterPath) {
    await deleteHomeMediaFile(before.heroVideoPosterPath)
  }

  await logAudit({
    entityType: 'hero-slide',
    entityId: 'hero-video',
    entityName: videoPath,
    action: 'media',
    details: 'Home hero video uploaded',
    user: actor,
  })

  return { success: true, heroVideoPath: videoPath, heroVideoPosterPath: posterPath }
})
