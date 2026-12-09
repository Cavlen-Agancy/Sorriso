import { defineEventHandler, readMultipartFormData, createError } from 'h3'
import { requirePermission } from '../../../utils/auth'
import { upsertSiteSettings, getSiteSettings } from '../../../utils/site-settings'
import { logAudit } from '../../../utils/audit'
import { deleteHomeMediaFile, saveHomeVideo } from '../../../utils/storage'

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
  // The original is kept out of the public scopes; what ships is a compressed
  // H.264 MP4 plus a poster frame.
  const saved = await saveHomeVideo(videoPart.data, 'hero', posterPart?.data ?? null)
  const videoPath = saved.videoPath
  const posterPath = saved.posterPath ?? before?.heroVideoPosterPath ?? null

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
    details: `Home hero video uploaded (${Math.round(saved.before.bytes / 1024)}KB ${saved.before.width}x${saved.before.height} -> ${Math.round(saved.after.bytes / 1024)}KB ${saved.after.width}x${saved.after.height})`,
    user: actor,
  })

  return { success: true, heroVideoPath: videoPath, heroVideoPosterPath: posterPath }
})
