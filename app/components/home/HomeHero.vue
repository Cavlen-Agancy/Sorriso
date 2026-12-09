<script setup lang="ts">
import { ChevronLeft, Volume2, VolumeX } from 'lucide-vue-next'

const triggerBooking = inject<(serviceSlug?: string) => void>('homeBookingTrigger', () => {})

// Shared with the reels section (one request for the whole home page).
const { data: media } = await useHomeMedia()

const heroVideoPath = computed(() => media.value?.heroVideoPath || '')
const heroVideoPoster = computed(() => media.value?.heroVideoPosterPath || '/images/landing/hero-child.webp')

// The poster is the first thing a visitor sees, so fetch it early; the film
// itself only starts downloading when the browser is ready to play it.
useHead(() => ({
  link: heroVideoPath.value
    ? [{ rel: 'preload', as: 'image', href: heroVideoPoster.value, fetchpriority: 'high' }]
    : [],
}))

// The film always sits in a wide frame: 16:9 on tablets and desktops, and a
// slightly taller 16:10 on phones so the band is not a sliver. Whatever the
// clip's own shape, it fills the frame edge to edge and is centred, so a clip
// shot for phones is cropped at the top and bottom instead of turning the
// frame tall. No letterbox bars, no stretching.

// Browsers only autoplay muted video, so the film starts muted and the
// visitor turns sound on with one tap.
const heroMuted = ref(true)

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
        <div v-if="heroVideoPath" class="lp-float relative w-full max-w-[560px]">
          <div
            class="lp-fade-up relative aspect-[16/10] w-full overflow-hidden rounded-[26px] border border-ink/10 bg-ink shadow-[0_30px_60px_-30px_rgba(15,35,48,0.45)] sm:aspect-video sm:rounded-[30px]"
            style="animation-delay: 140ms"
          >
            <video
              :key="heroVideoPath"
              :src="heroVideoPath"
              :poster="heroVideoPoster"
              class="h-full w-full object-cover object-center"
              autoplay
              :muted="heroMuted"
              loop
              playsinline
              preload="none"
              :aria-label="$t('home.hero.videoAlt')"
            />
            <button
              v-if="heroVideoPath"
              type="button"
              class="absolute bottom-3 end-3 flex h-11 w-11 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur transition-colors hover:bg-black/75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              :aria-label="heroMuted ? $t('home.hero.soundOn') : $t('home.hero.soundOff')"
              @click="heroMuted = !heroMuted"
            >
              <VolumeX v-if="heroMuted" class="h-5 w-5" aria-hidden="true" />
              <Volume2 v-else class="h-5 w-5" aria-hidden="true" />
            </button>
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
              src="/images/landing/hero-child.webp"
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

        </div>
      </div>
    </div>
  </section>
</template>
