// Home page media (hero film + reels) shared rules.

/** The home reels carousel shows exactly three reels. */
export const MAX_REELS = 3

/** Public shape of a reel row. */
export interface PublicReel {
  id: string
  videoPath: string
  posterPath: string | null
  titleAr: string | null
  titleEn: string | null
}

/** Trimmed, length-capped optional caption. */
export function cleanTitle(value: unknown, max = 120): string | null {
  if (typeof value !== 'string') return null
  const trimmed = value.trim()
  return trimmed ? trimmed.slice(0, max) : null
}
