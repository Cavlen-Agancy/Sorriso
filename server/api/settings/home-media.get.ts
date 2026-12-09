import { defineCachedEventHandler } from 'nitropack/runtime'
import { prisma } from '../../utils/prisma'
import { getSiteSettings } from '../../utils/site-settings'

// Public home page media: the hero film (shown instead of the hero image when
// set) and the active reels in display order. Cached briefly so a freshly
// uploaded video appears within half a minute without a deploy.
export default defineCachedEventHandler(async () => {
  const [settings, reels] = await Promise.all([
    getSiteSettings(),
    prisma.homeReel.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
      select: { id: true, videoPath: true, posterPath: true, titleAr: true, titleEn: true },
    }),
  ])
  return {
    heroVideoPath: settings?.heroVideoPath ?? null,
    heroVideoPosterPath: settings?.heroVideoPosterPath ?? null,
    reels,
  }
}, { maxAge: 20 })
