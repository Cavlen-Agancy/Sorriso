import { requirePermission } from '../../../utils/auth'
import { prisma } from '../../../utils/prisma'
import { getSiteSettings } from '../../../utils/site-settings'
import { MAX_REELS } from '../../../utils/home-media'

// Everything the admin media panel shows: the hero film and the reels.
export default defineEventHandler(async (event) => {
  await requirePermission(event, 'settings.business')
  const [settings, reels] = await Promise.all([
    getSiteSettings(),
    prisma.homeReel.findMany({ orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }] }),
  ])
  return {
    heroVideoPath: settings?.heroVideoPath ?? null,
    heroVideoPosterPath: settings?.heroVideoPosterPath ?? null,
    maxReels: MAX_REELS,
    reels,
  }
})
