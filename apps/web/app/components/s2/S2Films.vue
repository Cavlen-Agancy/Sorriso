<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'

type Film = { src: string, poster: string, ar: string, en: string }

const props = withDefaults(defineProps<{ films?: Film[] }>(), { films: () => [] })

const { t, locale } = useI18n()

const FALLBACK: Film[] = [
  { src: '/videos/clip-1-web.mp4', poster: '/images/films/film-1.webp', ar: 'الاستقبال', en: 'Reception' },
  { src: '/videos/clip-3-web.mp4', poster: '/images/films/film-3.webp', ar: 'فريق العيادة', en: 'Our team' },
  { src: '/videos/clip-4-web.mp4', poster: '/images/films/film-4.webp', ar: 'داخل العيادة', en: 'Inside the clinic' },
  { src: '/videos/clip-2-web.mp4', poster: '/images/films/film-2.webp', ar: 'تجربة مريض', en: "A patient's story" },
]

const items = computed<Film[]>(() => (props.films && props.films.length ? props.films : FALLBACK))
const total = computed(() => items.value.length)
const capOf = (f: Film) => (locale.value === 'ar' ? f.ar : f.en)

const index = ref(0)
const stage = ref<HTMLElement | null>(null)
const status = ref('')
const widths = ref<number[]>([])
const playing = ref<Record<number, boolean>>({})
const reduced = ref(false)
const rtl = computed(() => locale.value === 'ar')

let timer: ReturnType<typeof setInterval> | null = null
let stopped = false
let hovering = false

function stopTimer() { if (timer) { clearInterval(timer); timer = null } }
function startTimer() {
  stopTimer()
  if (reduced.value || stopped) return
  timer = setInterval(() => { if (!hovering) go(index.value + 1, false) }, 5000)
}
function go(i: number, manual = false) {
  index.value = ((i % total.value) + total.value) % total.value
  if (manual) { stopped = true; stopTimer() }
  pauseAll()
}
function pauseAll() {
  document.querySelectorAll<HTMLVideoElement>('.s2 video.film-video').forEach(v => v.pause())
}

function offset(i: number) {
  let d = i - index.value
  if (d > total.value / 2) d -= total.value
  if (d < -total.value / 2) d += total.value
  return d
}

function slideStyle(i: number) {
  const w = widths.value[index.value] || 300
  const small = typeof window !== 'undefined' && window.matchMedia('(max-width: 860px)').matches
  const step = w * (small ? 0.84 : 0.8) * (rtl.value ? -1 : 1)
  const d = offset(i)
  const ad = Math.abs(d)
  const near = Math.min(ad, 1)
  const far = Math.max(Math.min(ad, 2) - 1, 0)
  const scale = 1 - 0.16 * near - 0.08 * far
  const blur = 3.6 * near + 4.5 * far
  const op = ad === 0 ? 1 : (ad === 1 ? 0.62 : Math.max(0, 0.4 - (ad - 1) * 0.3))
  return {
    transform: `translateX(-50%) translateX(${(d * step).toFixed(1)}px) scale(${scale.toFixed(3)})`,
    filter: reduced.value ? 'none' : `blur(${blur.toFixed(2)}px) brightness(${(1 - 0.16 * near).toFixed(2)})`,
    opacity: String(op),
    zIndex: String(20 - Math.round(ad)),
    pointerEvents: (ad === 0 ? 'auto' : 'none') as 'auto' | 'none',
  }
}

function measure() {
  const nodes = stage.value?.querySelectorAll<HTMLElement>('.fs-slide')
  if (nodes) widths.value = Array.from(nodes).map(n => n.offsetWidth)
}

async function play(i: number, event: Event) {
  stopped = true; stopTimer()
  const frame = (event.currentTarget as HTMLElement).closest('.film-frame') as HTMLElement | null
  if (!frame) return
  let video = frame.querySelector<HTMLVideoElement>('video.film-video')
  pauseAll()
  if (!video) {
    video = document.createElement('video')
    video.className = 'film-video'
    video.src = items.value[i]!.src
    video.poster = items.value[i]!.poster
    video.controls = true
    video.playsInline = true
    video.setAttribute('playsinline', '')
    video.preload = 'none'
    video.addEventListener('playing', () => { playing.value[i] = true; status.value = '' })
    video.addEventListener('error', () => { playing.value[i] = false; status.value = t('s2.video_error') })
    frame.appendChild(video)
  }
  status.value = t('s2.video_loading')
  video.play().catch(() => { status.value = '' })
}

let sx = 0, sy = 0, swiping = false
function down(e: PointerEvent) { if (e.button) return; sx = e.clientX; sy = e.clientY; swiping = true }
function up(e: PointerEvent) {
  if (!swiping) return
  swiping = false
  const dx = e.clientX - sx, dy = e.clientY - sy
  if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy)) {
    const forward = rtl.value ? dx > 0 : dx < 0
    go(index.value + (forward ? 1 : -1), true)
  }
}
function enter() { hovering = true }
function leave() { hovering = false }

onMounted(async () => {
  reduced.value = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  await nextTick()
  measure()
  window.addEventListener('resize', measure)
  startTimer()
})
onBeforeUnmount(() => {
  stopTimer()
  window.removeEventListener('resize', measure)
})
</script>

<template>
  <section id="videos" class="films">
    <div class="films-head">
      <div class="shell sec-grid">
        <div class="sec-aside"><p class="eyebrow">{{ t('s2.video_kicker') }}</p></div>
        <div class="sec-body">
          <h2 class="sec-title inv">{{ t('s2.video_title_a') }}<em>{{ t('s2.video_title_b') }}</em></h2>
          <p class="sec-note inv">{{ t('s2.video_desc') }}</p>
        </div>
      </div>
    </div>
    <div class="fs" @mouseenter="enter" @mouseleave="leave">
      <div ref="stage" class="fs-stage" role="group" aria-roledescription="carousel" :aria-label="t('s2.video_kicker')" @pointerdown="down" @pointerup="up" @pointercancel="swiping = false">
        <figure
          v-for="(f, i) in items"
          :key="f.src"
          class="film fs-slide"
          :class="{ 'is-active': i === index }"
          :aria-hidden="i === index ? 'false' : 'true'"
          :style="slideStyle(i)"
        >
          <div class="film-frame" :class="{ 'is-playing': playing[i] }">
            <img
              class="film-poster"
              :src="f.poster"
              :srcset="`${f.poster.replace('.webp', '-360.webp')} 360w, ${f.poster.replace('.webp', '-540.webp')} 540w, ${f.poster} 720w`"
              sizes="(max-width: 860px) 74vw, 320px"
              alt=""
              width="720"
              height="1280"
              loading="lazy"
              decoding="async"
            >
            <button class="film-play" type="button" :tabindex="i === index ? 0 : -1" :aria-label="`${t('s2.video_play')}: ${capOf(f)}`" @click="play(i, $event)">
              <span aria-hidden="true">&#9658;</span>
            </button>
          </div>
          <figcaption><span class="bg-num">{{ String(i + 1).padStart(2, '0') }}</span><span class="bg-cap">{{ capOf(f) }}</span></figcaption>
        </figure>
      </div>
      <div class="fs-nav">
        <button class="fs-arrow fs-prev" type="button" :aria-label="t('s2.video_prev')" @click="go(index - 1, true)">&#8249;</button>
        <div class="fs-dots" role="tablist" :aria-label="t('s2.video_kicker')">
          <button
            v-for="(f, i) in items"
            :key="`dot-${i}`"
            class="fs-dot"
            :class="{ 'is-on': i === index }"
            type="button"
            :aria-selected="i === index ? 'true' : 'false'"
            :aria-label="`${t('s2.video_dot')} ${i + 1}`"
            @click="go(i, true)"
          />
        </div>
        <button class="fs-arrow fs-next" type="button" :aria-label="t('s2.video_next')" @click="go(index + 1, true)">&#8250;</button>
      </div>
    </div>
    <p class="reel-status" role="status" aria-live="polite">{{ status }}</p>
  </section>
</template>
