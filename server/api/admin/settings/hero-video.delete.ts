import { requirePermission } from '../../../utils/auth'
import { upsertSiteSettings, getSiteSettings } from '../../../utils/site-settings'
import { logAudit } from '../../../utils/audit'
import { deleteHomeMediaFile } from '../../../utils/storage'

// Remove the hero film; the hero falls back to the image.
export default defineEventHandler(async (event) => {
  const actor = await requirePermission(event, 'settings.business')
  const before = await getSiteSettings()
  await upsertSiteSettings({ heroVideoPath: null, heroVideoPosterPath: null })
  await deleteHomeMediaFile(before?.heroVideoPath)
  await deleteHomeMediaFile(before?.heroVideoPosterPath)
  await logAudit({
    entityType: 'hero-slide',
    entityId: 'hero-video',
    entityName: before?.heroVideoPath || 'hero-video',
    action: 'deleted',
    details: 'Home hero video removed',
    user: actor,
  })
  return { success: true }
})
