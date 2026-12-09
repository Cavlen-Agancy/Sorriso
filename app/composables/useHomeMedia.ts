// One shared fetch for the home page media (hero film + reels). Both the hero
// and the reels section call this, so the page makes a single request and the
// two components never disagree about the payload shape.
export interface HomeReelMedia {
  id: string
  videoPath: string
  posterPath: string | null
  titleAr: string | null
  titleEn: string | null
}

export interface HomeMedia {
  heroVideoPath: string | null
  heroVideoPosterPath: string | null
  reels: HomeReelMedia[]
}

export function useHomeMedia() {
  return useAsyncData<HomeMedia>('home-media', () => $fetch<HomeMedia>('/api/settings/home-media'), {
    default: () => ({ heroVideoPath: null, heroVideoPosterPath: null, reels: [] as HomeReelMedia[] }),
  })
}
