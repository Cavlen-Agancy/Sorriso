<script setup lang="ts">
import { ChevronLeft, ChevronRight, Play, Volume2, VolumeX } from 'lucide-vue-next'

const REEL_INTERVAL_MS = 7000

const { t, locale } = useI18n()

const { data } = await useHomeMedia()

const reels = computed(() => data.value?.reels ?? [])
const active = ref(0)
const paused = ref(false)
const reduceMotion = ref(false)

// Only the reel in front is a <video>, and nothing mounts until the section is
// close to the viewport. Three clips downloading for a carousel the visitor may
// never reach was most of what made this page heavy.
const sectionEl = ref<HTMLElement | null>(null)
const inView = ref(false)
// Reels start muted (browsers block unmuted autoplay); one tap turns sound on.
const reelMuted = ref(true)
let observer: IntersectionObserver | null = null
let timer: ReturnType<typeof setInterval> | null = null

const activeIndex = computed(() => (reels.value.length ? Math.min(active.value, reels.value.length - 1) : 0))

function caption(reel: HomeReelMedia): string {
  const ar = (reel.titleAr || '').trim()
  const en = (reel.titleEn || '').trim()
  return locale.value === 'ar' ? (ar || en) : (en || ar)
}

/** Front slide is flat; the two behind it shrink, blur and dim. */
function slideStyle(index: number) {
  const total = reels.value.length
  if (!total) return {}
  let offset = (index - activeIndex.value + total) % total
  if (offset > total / 2) offset -= total
  const distance = Math.abs(offset)
  const scale = distance === 0 ? 1 : distance === 1 ? 0.78 : 0.6
  const shift = distance === 1 ? 95 : 85
  return {
    transform: `translate(-50%, -50%) translateX(${offset * shift}%) scale(${scale})`,
    filter: distance === 0 ? 'none' : `blur(${distance * 4}px) brightness(${1 - distance * 0.25})`,
    opacity: distance > 2 ? '0' : distance === 2 ? '0.45' : '1',
    zIndex: String(10 - distance),
    pointerEvents: (distance > 2 ? 'none' : 'auto') as 'none' | 'auto',
  }
}

async function syncVideos() {
  if (!import.meta.client) return
  await nextTick()
  const el = sectionEl.value?.querySelector<HTMLVideoElement>('video') ?? null
  if (!el) return
  if (inView.value && !reduceMotion.value && !paused.value) {
    el.play().catch(() => {})
  }
  else {
    el.pause()
    try {
      el.currentTime = 0
    }
    catch {
      // Metadata not ready yet; nothing to rewind.
    }
  }
}

function restartTimer() {
  if (timer) clearInterval(timer)
  timer = null
  if (!import.meta.client) return
  if (reduceMotion.value || paused.value || reels.value.length < 2) return
  if (typeof document !== 'undefined' && document.hidden) return
  timer = setInterval(() => goTo(activeIndex.value + 1), REEL_INTERVAL_MS)
}

function goTo(index: number) {
  const total = reels.value.length
  if (!total) return
  active.value = (index + total) % total
  void syncVideos()
  restartTimer()
}

function hold() {
  paused.value = true
  restartTimer()
}

function release() {
  paused.value = false
  restartTimer()
}

let startX: number | null = null
function onPointerDown(event: PointerEvent) {
  startX = event.clientX
}
function onPointerUp(event: PointerEvent) {
  if (startX === null) return
  const delta = event.clientX - startX
  startX = null
  if (Math.abs(delta) < 40) return
  goTo(activeIndex.value + (delta < 0 ? 1 : -1))
}

function onVisibility() {
  restartTimer()
}

onMounted(() => {
  reduceMotion.value = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (sectionEl.value && typeof IntersectionObserver !== 'undefined') {
    observer = new IntersectionObserver((entries) => {
      inView.value = !!entries[0]?.isIntersecting
      void syncVideos()
    }, { rootMargin: '200px' })
    observer.observe(sectionEl.value)
  }
  else {
    inView.value = true
  }
  void syncVideos()
  restartTimer()
  document.addEventListener('visibilitychange', onVisibility)
})

onBeforeUnmount(() => {
  if (timer) clearInterval(timer)
  timer = null
  observer?.disconnect()
  observer = null
  document.removeEventListener('visibilitychange', onVisibility)
})

watch(reels, () => {
  active.value = 0
  void syncVideos()
  restartTimer()
})
</script>

<template>
  <section
    v-if="reels.length"
    id="reels"
    ref="sectionEl"
    class="relative overflow-hidden bg-[#123A52] py-16 text-paper sm:py-24"
    aria-labelledby="home-reels-heading"
  >
    <!-- soft brand glows -->
    <div class="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-brand-blue/40 blur-[110px]" aria-hidden="true" />
    <div class="pointer-events-none absolute -right-20 bottom-0 h-80 w-80 rounded-full bg-sorriso-yellow/20 blur-[120px]" aria-hidden="true" />

    <div class="relative mx-auto w-full max-w-[1200px] px-5 sm:px-8">
      <div class="grid items-end gap-6 lg:grid-cols-12">
        <div class="lg:col-span-7">
          <p class="flex items-center gap-2 text-sm font-bold text-sorriso-yellow">
            <span class="h-1.5 w-1.5 rounded-full bg-sorriso-yellow" aria-hidden="true" />
            {{ $t('home.reels.eyebrow') }}
          </p>
          <h2 id="home-reels-heading" class="mt-4 text-[clamp(1.7rem,3.1vw,2.6rem)] font-black leading-[1.3] text-white">
            {{ $t('home.reels.title') }}
          </h2>
        </div>
        <p class="text-[15px] leading-[1.9] text-blue-100/75 lg:col-span-5">
          {{ $t('home.reels.subtitle') }}
        </p>
      </div>
    </div>

    <div
      class="relative mx-auto mt-10 w-full max-w-[1100px]"
      @mouseenter="hold"
      @mouseleave="release"
      @focusin="hold"
      @focusout="release"
    >
      <div
        class="relative h-[calc(var(--sw)*16/9+16px)] touch-pan-y"
        :style="{ '--sw': 'clamp(190px, 52vw, 300px)' }"
        role="group"
        aria-roledescription="carousel"
        :aria-label="$t('home.reels.label')"
        @pointerdown="onPointerDown"
        @pointerup="onPointerUp"
        @pointercancel="startX = null"
      >
        <div
          v-for="(reel, index) in reels"
          :key="reel.id"
          class="absolute left-1/2 top-1/2 h-[calc(var(--sw)*16/9)] w-[var(--sw)] cursor-pointer overflow-hidden rounded-[26px] border bg-black/60 transition-[transform,filter,opacity] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
          :class="index === activeIndex
            ? 'border-sorriso-yellow/70 shadow-[0_30px_70px_-30px_rgba(0,0,0,0.8)]'
            : 'border-white/10'"
          :style="slideStyle(index)"
          :aria-hidden="index !== activeIndex"
          @click="index !== activeIndex && goTo(index)"
        >
          <video
            v-if="inView && index === activeIndex"
            :src="reel.videoPath"
            :poster="reel.posterPath || undefined"
            class="h-full w-full object-cover"
            :muted="reelMuted"
            loop
            playsinline
            preload="none"
            tabindex="-1"
          />
          <img
            v-else-if="reel.posterPath"
            :src="reel.posterPath"
            alt=""
            class="h-full w-full object-cover"
            loading="lazy"
            decoding="async"
          >

          <button
            v-if="index === activeIndex && inView"
            type="button"
            class="absolute end-3 top-3 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur transition-colors hover:bg-black/75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            :aria-label="reelMuted ? $t('home.hero.soundOn') : $t('home.hero.soundOff')"
            @click.stop="reelMuted = !reelMuted"
          >
            <VolumeX v-if="reelMuted" class="h-5 w-5" aria-hidden="true" />
            <Volume2 v-else class="h-5 w-5" aria-hidden="true" />
          </button>

          <div
            v-if="index === activeIndex"
            class="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/25 to-transparent px-4 pb-4 pt-10"
          >
            <p v-if="caption(reel)" class="text-sm font-extrabold leading-snug text-white">
              {{ caption(reel) }}
            </p>
            <p v-else class="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-white/70">
              <Play class="h-3 w-3 fill-current" aria-hidden="true" />
              {{ $t('home.reels.nowPlaying') }}
            </p>
          </div>

          <div
            v-if="index === activeIndex && !reduceMotion && !paused"
            :key="activeIndex"
            class="reel-progress pointer-events-none absolute inset-x-0 bottom-0 h-1 bg-sorriso-yellow"
            aria-hidden="true"
          />
        </div>
      </div>

      <button
        type="button"
        class="absolute start-1 top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur transition-colors hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sorriso-yellow sm:flex"
        :aria-label="$t('home.reels.prev')"
        @click="goTo(activeIndex - 1)"
      >
        <ChevronLeft class="h-5 w-5 rtl:hidden" aria-hidden="true" />
        <ChevronRight class="hidden h-5 w-5 rtl:block" aria-hidden="true" />
      </button>
      <button
        type="button"
        class="absolute end-1 top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur transition-colors hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sorriso-yellow sm:flex"
        :aria-label="$t('home.reels.next')"
        @click="goTo(activeIndex + 1)"
      >
        <ChevronRight class="h-5 w-5 rtl:hidden" aria-hidden="true" />
        <ChevronLeft class="hidden h-5 w-5 rtl:block" aria-hidden="true" />
      </button>

      <div class="mt-5 flex items-center justify-center gap-2">
        <button
          v-for="(reel, index) in reels"
          :key="`dot-${reel.id}`"
          type="button"
          class="h-1.5 rounded-full transition-all duration-300"
          :class="index === activeIndex ? 'w-9 bg-sorriso-yellow' : 'w-3.5 bg-white/30 hover:bg-white/50'"
          :aria-label="$t('home.reels.slide', { n: index + 1 })"
          :aria-current="index === activeIndex ? 'true' : undefined"
          @click="goTo(index)"
        />
      </div>
    </div>
  </section>
</template>

<style scoped>
.reel-progress {
  animation: reel-progress 7s linear forwards;
}

@keyframes reel-progress {
  from { width: 0; }
  to { width: 100%; }
}

@media (prefers-reduced-motion: reduce) {
  .reel-progress { animation: none; }
}
</style>
