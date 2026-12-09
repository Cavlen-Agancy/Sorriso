<script setup lang="ts">
import { ChevronLeft, Star } from 'lucide-vue-next'

const triggerBooking = inject<(serviceSlug?: string) => void>('homeBookingTrigger', () => {})

// Shared with the reels section (one request for the whole home page).
const { data: media } = await useHomeMedia()

const heroVideoPath = computed(() => media.value?.heroVideoPath || '')
const heroVideoPoster = computed(() => media.value?.heroVideoPosterPath || '/images/landing/hero-child.jpg')

// A vertical clip keeps its whole frame inside a portrait rectangle; a wide one
// fills a wider rectangle. Decided from the uploaded file itself.
const heroVideoEl = ref<HTMLVideoElement | null>(null)
const heroVideoIsPortrait = ref(false)
const heroVideoRatio = ref(0)
function syncHeroVideoOrientation() {
  const el = heroVideoEl.value
  if (!el?.videoWidth || !el?.videoHeight) return
  heroVideoIsPortrait.value = el.videoHeight > el.videoWidth
  heroVideoRatio.value = el.videoWidth / el.videoHeight
}
// The frame takes the clip's own ratio, so nothing is cropped and no letterbox
// bars show. Portrait clips are capped by height, wide ones by the column width.
const heroFrameStyle = computed(() => {
  if (!heroVideoRatio.value) return { aspectRatio: '4 / 5' }
  return heroVideoIsPortrait.value
    ? { aspectRatio: String(heroVideoRatio.value), height: 'min(70vh, 620px)' }
    : { aspectRatio: String(heroVideoRatio.value) }
})
onMounted(() => {
  syncHeroVideoOrientation()
  nextTick(syncHeroVideoOrientation)
})
watch(heroVideoPath, () => {
  heroVideoIsPortrait.value = false
  nextTick(syncHeroVideoOrientation)
})

function scrollToServices() {
  document.getElementById('services')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}
</script>

<template>
  <section class="lp-hero-pattern relative overflow-hidden bg-sand lg:flex lg:min-h-[calc(100dvh-72px)] lg:items-center" aria-labelledby="home-hero-heading">
    <div class="mx-auto grid w-full max-w-[1200px] items-center gap-10 px-5 py-12 sm:px-8 lg:grid-cols-12 lg:gap-6 lg:py-16">
      <!-- Copy -->
      <div class="relative z-10 lg:col-span-6 lg:pe-6">
        <p class="lp-fade-up flex items-center gap-2 text-sm font-semibold text-brand-blue">
          <span class="h-2 w-2 rounded-full bg-[#3BA55D]" aria-hidden="true" />
          {{ $t('home.hero.eyebrow') }}
        </p>

        <h1 id="home-hero-heading" class="mt-5 text-[clamp(2.1rem,4.4vw,3.4rem)] font-black leading-[1.22] text-ink">
          <span class="lp-fade-up block" style="animation-delay:60ms">{{ $t('home.hero.headlineLines.0') }} {{ $t('home.hero.headlineLines.1') }}</span>
          <span class="lp-fade-up block" style="animation-delay:140ms">{{ $t('home.hero.headlineLines.2') }}</span>
          <span class="lp-fade-up relative mt-1 inline-block" style="animation-delay:220ms">
            {{ $t('home.hero.headlineLines.3') }}
            <svg
              class="absolute -bottom-2 start-0 h-3 w-full text-sorriso-yellow"
              viewBox="0 0 220 12"
              preserveAspectRatio="none"
              fill="none"
              aria-hidden="true"
            >
              <path d="M3 8.5C56 3 150 2.5 217 6.5" stroke="currentColor" stroke-width="4" stroke-linecap="round" />
            </svg>
          </span>
        </h1>

        <p class="lp-fade-up mt-6 max-w-[34rem] text-[17px] leading-[1.85] text-ink/70" style="animation-delay:300ms">
          {{ $t('home.hero.subtext') }}
        </p>

        <div class="lp-fade-up mt-8 flex flex-wrap items-center gap-5" style="animation-delay:380ms">
          <button
            type="button"
            class="inline-flex h-[52px] items-center justify-center rounded-full bg-sorriso-yellow px-8 text-[15px] font-extrabold text-ink shadow-[0_16px_30px_-18px_rgba(15,35,48,0.6)] transition-transform hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
            @click="triggerBooking()"
          >
            {{ $t('home.hero.ctaPrimary') }}
          </button>

          <button
            type="button"
            class="inline-flex items-center gap-1.5 border-b-2 border-sorriso-yellow pb-1 text-[15px] font-bold text-ink transition-colors hover:text-brand-blue focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-blue"
            @click="scrollToServices"
          >
            <ChevronLeft class="h-4 w-4" aria-hidden="true" />
            {{ $t('home.hero.ctaServices') }}
          </button>
        </div>
      </div>

      <!-- Media: the admin film sits in a rounded rectangle; without one the
           portrait keeps its circle and orbit. -->
      <div class="relative z-10 flex justify-center lg:col-span-6">
        <div v-if="heroVideoPath" class="lp-float relative w-full max-w-[520px]">
          <div
            class="lp-fade-up relative overflow-hidden rounded-[26px] border border-ink/10 bg-ink shadow-[0_30px_60px_-30px_rgba(15,35,48,0.45)] sm:rounded-[30px]"
            :class="heroVideoIsPortrait ? 'w-auto max-w-full' : 'w-full'"
            :style="{ ...heroFrameStyle, animationDelay: '140ms' }"
          >
            <video
              ref="heroVideoEl"
              :key="heroVideoPath"
              :src="heroVideoPath"
              :poster="heroVideoPoster"
              class="h-full w-full object-cover"
              autoplay
              muted
              loop
              playsinline
              preload="metadata"
              :aria-label="$t('home.hero.videoAlt')"
              @loadedmetadata="syncHeroVideoOrientation"
              @loadeddata="syncHeroVideoOrientation"
            />
          </div>

          <!-- specialists badge -->
          <span
            class="absolute -start-3 top-5 inline-flex items-center gap-2 rounded-full bg-paper px-4 py-2 text-xs font-bold text-ink shadow-[0_10px_24px_-16px_rgba(15,35,48,0.5)]"
          >
            <span class="h-1.5 w-1.5 rounded-full bg-sorriso-yellow" aria-hidden="true" />
            {{ $t('home.hero.specialistsBadge') }}
          </span>

          <!-- rating pill -->
          <div
            class="absolute -bottom-4 end-2 inline-flex items-center gap-2 rounded-full bg-paper px-4 py-2.5 text-xs font-bold text-ink shadow-[0_14px_30px_-18px_rgba(15,35,48,0.55)]"
          >
            <span class="text-sm font-black">4.7</span>
            <span class="flex items-center gap-0.5 text-sorriso-yellow" aria-hidden="true">
              <Star v-for="s in 5" :key="s" class="h-3 w-3 fill-current" />
            </span>
            <span class="text-ink/60">· {{ $t('home.hero.ratingPillCount') }}</span>
          </div>
        </div>

        <div v-else class="lp-float relative w-full max-w-[430px]">
          <!-- dashed orbit -->
          <div
            class="pointer-events-none absolute inset-0 scale-[1.14] rounded-full border border-dashed border-ink/15"
            aria-hidden="true"
          />

          <div class="lp-fade-up relative aspect-square w-full overflow-hidden rounded-full shadow-[0_30px_60px_-30px_rgba(15,35,48,0.45)]" style="animation-delay:140ms">
            <img
              src="/images/landing/hero-child.jpg"
              :alt="$t('home.hero.imageAlt')"
              class="h-full w-full object-cover"
              width="1000"
              height="1000"
              fetchpriority="high"
            >
          </div>

          <!-- yellow arc -->
          <svg
            class="pointer-events-none absolute -start-2 bottom-4 h-[92%] w-[104%] text-sorriso-yellow"
            viewBox="0 0 200 200"
            fill="none"
            aria-hidden="true"
          >
            <path d="M22 150A88 88 0 0 1 30 62" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" />
          </svg>

          <!-- specialists badge -->
          <span
            class="absolute -start-3 top-6 inline-flex items-center gap-2 rounded-full bg-paper px-4 py-2 text-xs font-bold text-ink shadow-[0_10px_24px_-16px_rgba(15,35,48,0.5)]"
          >
            <span class="h-1.5 w-1.5 rounded-full bg-sorriso-yellow" aria-hidden="true" />
            {{ $t('home.hero.specialistsBadge') }}
          </span>

          <!-- rating pill -->
          <div
            class="absolute -bottom-1 end-0 inline-flex items-center gap-2 rounded-full bg-paper px-4 py-2.5 text-xs font-bold text-ink shadow-[0_14px_30px_-18px_rgba(15,35,48,0.55)] sm:end-2"
          >
            <span class="text-sm font-black">4.7</span>
            <span class="flex items-center gap-0.5 text-sorriso-yellow" aria-hidden="true">
              <Star v-for="s in 5" :key="s" class="h-3 w-3 fill-current" />
            </span>
            <span class="text-ink/60">· {{ $t('home.hero.ratingPillCount') }}</span>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
