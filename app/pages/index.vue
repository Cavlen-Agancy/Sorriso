<script setup lang="ts">
import { CalendarCheck } from 'lucide-vue-next'

definePageMeta({
  layout: 'home',
})

const { t, setLocale } = useI18n()
await setLocale('ar')

useSeoMeta({
  title: () => t('home.meta.title'),
  description: () => t('home.meta.description'),
})

const pageRoot = ref<HTMLElement | null>(null)
const heroScallopEl = ref<HTMLElement | null>(null)
const heroDarkenEl = ref<HTMLElement | null>(null)
const heroContentEl = ref<HTMLElement | null>(null)
const heroCircleEl = ref<HTMLElement | null>(null)
const heroSmilePathEl = ref<SVGPathElement | null>(null)
const hasScrolled = ref(false)

const smileLineRef = ref<{ pathEl: SVGPathElement | null, containerEl: HTMLElement | null } | null>(null)
const experienceRef = ref<{ countEl: HTMLElement | null } | null>(null)
const firstVisitRef = ref<{ progressLineEl: HTMLElement | null } | null>(null)
const ratingRef = ref<{ ratingEl: HTMLElement | null } | null>(null)

const isOverLight = inject<Ref<boolean>>('homeOverLight', ref(false))
const bookingSheetOpen = inject<Ref<boolean>>('homeBookingSheetOpen', ref(false))
const triggerBooking = inject<(serviceSlug?: string) => void>('homeBookingTrigger', () => {})

const dialogEl = ref<HTMLElement | null>(null)
let lastFocusedBeforeModal: HTMLElement | null = null

const headlineLineKeys = [
  'home.hero.headlineLines.0',
  'home.hero.headlineLines.1',
  'home.hero.headlineLines.2',
  'home.hero.headlineLines.3',
]

const marqueeItems = [
  'home.hero.marqueeItems.0',
  'home.hero.marqueeItems.1',
  'home.hero.marqueeItems.2',
  'home.hero.marqueeItems.3',
  'home.hero.marqueeItems.4',
  'home.hero.marqueeItems.5',
]

function scrollToCare() {
  document.getElementById('care')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  return Array.from(
    container.querySelectorAll<HTMLElement>(
      'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    ),
  )
}

function handleDialogKeydown(e: KeyboardEvent) {
  if (!bookingSheetOpen.value) return
  if (e.key === 'Escape') {
    e.preventDefault()
    bookingSheetOpen.value = false
    return
  }
  if (e.key === 'Tab' && dialogEl.value) {
    const focusables = getFocusableElements(dialogEl.value)
    if (!focusables.length) return
    const first = focusables[0]!
    const last = focusables[focusables.length - 1]!
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault()
      last.focus()
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault()
      first.focus()
    }
  }
}

watch(bookingSheetOpen, async (open) => {
  if (!import.meta.client) return
  if (open) {
    lastFocusedBeforeModal = document.activeElement as HTMLElement | null
    await nextTick()
    if (dialogEl.value) {
      const focusables = getFocusableElements(dialogEl.value)
      focusables[0]?.focus()
    }
    window.addEventListener('keydown', handleDialogKeydown)
  } else {
    window.removeEventListener('keydown', handleDialogKeydown)
    lastFocusedBeforeModal?.focus?.()
    lastFocusedBeforeModal = null
  }
})

function onWindowScroll() {
  if (window.scrollY > 24 && !hasScrolled.value) {
    hasScrolled.value = true
  }
  probeHeaderBand()
}

// Adaptive header polarity: ask what is actually under the bar instead of
// trusting scroll triggers, which drift out of sync with the real section.
function probeHeaderBand() {
  if (typeof document === 'undefined') return
  const y = 62
  const x = Math.round(window.innerWidth / 2)
  const stack = document.elementsFromPoint(x, y)
  const under = stack.find(el => !el.closest('header'))
  const band = under?.closest('[data-theme-band]') as HTMLElement | null
  isOverLight.value = band?.dataset.themeBand === 'light'
}

let isUnmounted = false
let cleanupMotion: (() => void) | null = null

onMounted(async () => {
  if (!import.meta.client || !pageRoot.value) return

  onWindowScroll()
  probeHeaderBand()
  window.addEventListener('scroll', onWindowScroll, { passive: true })
  window.addEventListener('resize', probeHeaderBand, { passive: true })

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  const [{ gsap }, { ScrollTrigger }, { default: Lenis }] = await Promise.all([
    import('gsap'),
    import('gsap/ScrollTrigger'),
    import('lenis'),
  ])

  if (isUnmounted || !pageRoot.value) return

  gsap.registerPlugin(ScrollTrigger)

  let lenis: InstanceType<typeof Lenis> | null = null
  let rafCallback: ((time: number) => void) | null = null

  if (!prefersReduced) {
    lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
      touchMultiplier: 1.4,
    })
    lenis.on('scroll', ScrollTrigger.update)
    rafCallback = (time: number) => {
      lenis?.raf(time * 1000)
    }
    gsap.ticker.add(rafCallback)
    gsap.ticker.lagSmoothing(0)
  }

  const ctx = gsap.context(() => {
    if (prefersReduced) return

    // 2. Hero headline word-by-word masked reveal (80ms stagger, connected Arabic words)
    gsap.from('.js-hero-word', {
      yPercent: 108,
      opacity: 0,
      duration: 0.72,
      stagger: 0.08,
      ease: 'power3.out',
    })

    gsap.from('.js-hero-fade', {
      y: 16,
      opacity: 0,
      duration: 0.6,
      stagger: 0.08,
      delay: 0.3,
      ease: 'power3.out',
    })

    // 3. Hero Smile Line self-drawing on load (1.4s)
    if (heroSmilePathEl.value) {
      const len = heroSmilePathEl.value.getTotalLength()
      gsap.set(heroSmilePathEl.value, {
        strokeDasharray: len,
        strokeDashoffset: len,
      })
      gsap.to(heroSmilePathEl.value, {
        strokeDashoffset: 0,
        duration: 1.4,
        delay: 0.2,
        ease: 'power2.out',
      })
    }

    // 4. Hero Scroll-Out Choreography (0.4x headline parallax, circle scale 1->1.15, pattern drift & bg darken)
    if (heroScallopEl.value) {
      gsap.to(heroScallopEl.value, {
        yPercent: 18,
        ease: 'none',
        scrollTrigger: {
          trigger: '#hero',
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      })
    }

    if (heroDarkenEl.value) {
      gsap.to(heroDarkenEl.value, {
        opacity: 0.55,
        ease: 'none',
        scrollTrigger: {
          trigger: '#hero',
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      })
    }

    if (heroContentEl.value) {
      gsap.to(heroContentEl.value, {
        yPercent: -24,
        opacity: 0.25,
        ease: 'none',
        scrollTrigger: {
          trigger: '#hero',
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      })
    }

    if (heroCircleEl.value) {
      gsap.fromTo(
        heroCircleEl.value,
        { scale: 1, y: 0 },
        {
          scale: 1.15,
          y: -36,
          ease: 'none',
          scrollTrigger: {
            trigger: '#hero',
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        },
      )
    }

    // 5. Continuous Page Smile Line scrubbed down remaining sections
    const smilePath = smileLineRef.value?.pathEl
    if (smilePath && pageRoot.value) {
      const totalLen = smilePath.getTotalLength()
      gsap.set(smilePath, {
        strokeDasharray: totalLen,
        strokeDashoffset: totalLen,
      })
      gsap.to(smilePath, {
        strokeDashoffset: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: pageRoot.value,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.8,
        },
      })
    }

    // 6. Section H2 word-by-word reveals
    gsap.utils.toArray<HTMLElement>('.js-word-reveal').forEach((heading) => {
      const words = heading.querySelectorAll('.word-inner')
      if (!words.length) return
      gsap.from(words, {
        yPercent: 110,
        opacity: 0,
        duration: 0.68,
        stagger: 0.045,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: heading,
          start: 'top 86%',
          once: true,
        },
      })
    })

    // 7. Count-ups (10 specialists & 4.7 rating)
    const expEl = experienceRef.value?.countEl
    if (expEl) {
      const counter = { val: 0 }
      gsap.to(counter, {
        val: 10,
        duration: 1.15,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: expEl,
          start: 'top 86%',
          once: true,
        },
        onUpdate: () => {
          expEl.textContent = String(Math.round(counter.val))
        },
      })
    }

    const rateEl = ratingRef.value?.ratingEl
    if (rateEl) {
      const counter = { val: 0 }
      gsap.to(counter, {
        val: 4.7,
        duration: 1.25,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: rateEl,
          start: 'top 86%',
          once: true,
        },
        onUpdate: () => {
          rateEl.textContent = counter.val.toFixed(1)
        },
      })
    }

    // 8. First-visit timeline scroll fill
    const timelineBar = firstVisitRef.value?.progressLineEl
    if (timelineBar) {
      gsap.fromTo(
        timelineBar,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: '#first-visit',
            start: 'top 68%',
            end: 'bottom 78%',
            scrub: 0.6,
          },
        },
      )
    }
  }, pageRoot.value)

  cleanupMotion = () => {
    ctx.revert()
    ScrollTrigger.getAll().forEach(st => st.kill())
    if (rafCallback) {
      gsap.ticker.remove(rafCallback)
    }
    lenis?.destroy()
  }
})

onBeforeUnmount(() => {
  isUnmounted = true
  isOverLight.value = false
  if (import.meta.client) {
    window.removeEventListener('scroll', onWindowScroll)
    window.removeEventListener('resize', probeHeaderBand)
    window.removeEventListener('keydown', handleDialogKeydown)
  }
  cleanupMotion?.()
  setLocale('ar')
})
</script>

<template>
  <div ref="pageRoot" class="relative overflow-x-clip">
    <!-- Signature Continuous Smile Line running down remaining sections -->
    <HomeSmileLine ref="smileLineRef" />

    <!-- 1. HERO SECTION (Exact 100svh, full-bleed #0b1f2b to #163a4d) -->
    <section
      id="hero"
      data-theme-band="dark"
      aria-labelledby="home-hero-heading"
      class="relative flex h-[100svh] min-h-[600px] flex-col justify-start overflow-hidden bg-gradient-to-b from-sorriso-ink to-sorriso-navy pb-24 pt-24 sm:pt-28 lg:justify-center lg:pb-[10vh] lg:pt-28"
    >
      <!-- Full-bleed overflow-clipped visual layer -->
      <div class="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <!-- Scalloped smile-arc pattern at 5% opacity drifting slowly -->
        <div
          ref="heroScallopEl"
          class="home-hero-scallop absolute -top-24 inset-x-0 -bottom-24"
        />

        <!-- Scroll-out darkening overlay -->
        <div
          ref="heroDarkenEl"
          class="absolute inset-0 bg-sorriso-ink opacity-0"
        />

        <!-- Circle Media Shape on inline-end (left side in RTL), partly cropped off edge -->
        <div
          ref="heroCircleEl"
          class="absolute -bottom-24 -left-12 z-10 h-[250px] w-[250px] sm:-bottom-20 sm:-left-16 sm:h-[380px] sm:w-[380px] lg:bottom-auto lg:-left-24 lg:top-1/2 lg:h-[560px] lg:w-[560px] lg:-translate-y-1/2"
        >
          <!-- Offset thin yellow ring behind circle -->
          <div class="absolute inset-0 translate-x-3 translate-y-3 rounded-full border-2 border-sorriso-yellow/75 sm:translate-x-4 sm:translate-y-4" />

          <!-- Brand blue gradient circle holding video/photo slot + tooth pattern -->
          <!-- REPLACE: real clinic photo/video -->
          <div
            class="home-motif-tooth-hero relative h-full w-full overflow-hidden rounded-full bg-gradient-to-br from-sorriso-blue via-[#1c577a] to-sorriso-navy"
          >
            <video
              autoplay
              muted
              loop
              playsinline
              poster=""
              aria-hidden="true"
              class="hidden h-full w-full object-cover"
            />
          </div>
        </div>
      </div>

      <!-- Hero Primary Content (5 elements max: Header + Tag + Headline + Sub/CTA/Proof + Circle Media) -->
      <div
        ref="heroContentEl"
        class="relative z-20 mx-auto w-full max-w-6xl px-5 sm:px-8"
      >
        <div class="max-w-3xl py-2 sm:py-[4vh] lg:py-[6vh]">
          <!-- Tag -->
          <p class="js-hero-fade text-xs font-extrabold text-sorriso-yellow sm:text-sm">
            {{ $t('home.hero.eyebrow') }}
          </p>

          <!-- H1: Four short stacked lines, last word in yellow with 2 attached logo sparkles -->
          <h1 id="home-hero-heading" class="home-h1 mt-4 text-white">
            <span
              v-for="(lineKey, lineIdx) in headlineLineKeys"
              :key="lineKey"
              class="block"
            >
              <span
                v-if="lineIdx === 3"
                class="relative inline-flex items-baseline gap-3 text-sorriso-yellow"
              >
                <span class="word-mask">
                  <span class="word-inner js-hero-word">{{ $t(lineKey) }}</span>
                </span>
                <!-- 2 small 4-point sparkles attached to the yellow word like in the logo -->
                <span class="pointer-events-none inline-flex -translate-y-3.5 -translate-x-1.5 items-start gap-0.5 text-sorriso-yellow" aria-hidden="true">
                  <svg class="h-4 w-4 sm:h-5 sm:w-5" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 1L14.3 9.7L23 12L14.3 14.3L12 23L9.7 14.3L1 12L9.7 9.7L12 1Z" />
                  </svg>
                  <svg class="mt-2 h-2.5 w-2.5 sm:h-3 sm:w-3" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 1L14.3 9.7L23 12L14.3 14.3L12 23L9.7 14.3L1 12L9.7 9.7L12 1Z" />
                  </svg>
                </span>
              </span>

              <template v-else>
                <span
                  v-for="(word, wordIdx) in splitArabicWords($t(lineKey))"
                  :key="wordIdx"
                  class="word-mask"
                >
                  <span class="word-inner js-hero-word">{{ word }}</span><span v-if="wordIdx < splitArabicWords($t(lineKey)).length - 1">&nbsp;</span>
                </span>
              </template>
            </span>
          </h1>

          <!-- Sub + Primary CTA + Quiet Proof Line -->
          <div class="js-hero-fade mt-5 space-y-4 sm:mt-6 sm:space-y-5">
            <p class="max-w-2xl text-base font-normal leading-relaxed text-sorriso-mist/90 sm:text-lg">
              {{ $t('home.hero.subtext') }}
            </p>

            <div class="flex flex-wrap items-center gap-5">
              <button
                type="button"
                class="inline-flex h-14 items-center gap-3 rounded-full bg-sorriso-yellow px-8 text-sm font-black text-sorriso-navy shadow-[0_12px_30px_-12px_rgba(11,31,43,0.5)] transition-transform duration-150 hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:text-base"
                @click="triggerBooking()"
              >
                <span>{{ $t('home.hero.ctaPrimary') }}</span>
                <!-- Inline SVG Arrow Flipped for RTL (pointing left) -->
                <svg class="h-4 w-4" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                  <path
                    d="M15.5 10H4.5M4.5 10L9.5 5M4.5 10L9.5 15"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
              </button>

              <a
                href="#care"
                class="text-sm font-bold text-sorriso-mist underline decoration-sorriso-yellow/70 underline-offset-4 transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sorriso-yellow"
                @click.prevent="scrollToCare"
              >
                {{ $t('home.hero.ctaServices') }}
              </a>
            </div>

            <p class="text-xs font-semibold text-sorriso-mist/75 sm:text-sm">
              {{ $t('home.hero.proofLine') }}
            </p>
          </div>
        </div>
      </div>

      <!-- Thin Yellow Vertical Scroll Line (disappears after first scroll) -->
      <div
        class="pointer-events-none absolute bottom-20 left-1/2 z-20 -translate-x-1/2 transition-opacity duration-300 lg:bottom-6"
        :class="hasScrolled ? 'opacity-0' : 'opacity-100'"
        aria-hidden="true"
      >
        <div class="home-scroll-line h-8 w-[1.5px] bg-sorriso-yellow" />
      </div>

      <!-- Hero Smile Line SVG: sweeps below headline and runs along bottom edge of hero -->
      <svg
        class="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-28 w-full sm:h-36"
        viewBox="0 0 1440 150"
        preserveAspectRatio="none"
        fill="none"
        aria-hidden="true"
      >
        <path
          ref="heroSmilePathEl"
          d="M 1360 14 C 1180 108, 880 138, 620 138 L 0 138"
          stroke="#fcce0c"
          stroke-width="3.5"
          stroke-linecap="round"
        />
      </svg>
    </section>

    <!-- 2. RTL SERVICES MARQUEE WITH SCALLOPED TOP WAVE EDGE -->
    <div
      data-theme-band="dark"
      class="home-marquee relative z-20 -mt-5 overflow-hidden bg-sorriso-navy pb-4 pt-9 text-sorriso-ivory"
    >
      <!-- Scalloped wave edge rising cleanly out of Hero -->
      <div class="pointer-events-none absolute inset-x-0 top-0 overflow-hidden leading-none" aria-hidden="true">
        <svg class="block h-5 w-full" viewBox="0 0 1440 28" preserveAspectRatio="none">
          <path
            d="M0,28 L0,12 Q180,0 360,14 T720,14 T1080,14 T1440,12 L1440,28 Z"
            fill="#163a4d"
          />
        </svg>
      </div>

      <div class="home-marquee-track items-center border-b border-white/10 pb-3">
        <div
          v-for="repeat in [1, 2]"
          :key="repeat"
          class="flex shrink-0 items-center gap-8 px-4"
        >
          <span
            v-for="(itemKey, idx) in marqueeItems"
            :key="`${repeat}-${idx}`"
            class="inline-flex items-center gap-4 whitespace-nowrap text-sm font-extrabold text-sorriso-mist sm:text-base"
          >
            <span>{{ $t(itemKey) }}</span>
            <span class="h-1.5 w-1.5 rounded-full bg-sorriso-yellow" aria-hidden="true" />
          </span>
        </div>
      </div>
    </div>

    <!-- 3. SERVICES / CARE CARDS (Ivory + Sticky Stacking Rounded Cards) -->
    <HomeFamilyStack />

    <!-- 4. EXPERIENCE & 10 SPECIALISTS (Navy + Count-up + 4 Pillars) -->
    <HomeExperienceSection ref="experienceRef" />

    <!-- 5. FIRST VISIT TIMELINE (Mist + Scroll-Filled Line) -->
    <HomeFirstVisitTimeline ref="firstVisitRef" />

    <!-- 6. GOOGLE RATING 4.7 (Ivory + Rounded Card + Conditional Reviews) -->
    <HomeRatingSection ref="ratingRef" />

    <!-- 7. FINAL CTA (Ink + Smile Line Cup + Pulsing Yellow Button) -->
    <HomeFinalCta />

    <!-- MOBILE STICKY BOOKING BAR (< lg) -->
    <div class="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-sorriso-ink/95 px-4 py-3 backdrop-blur-xl lg:hidden">
      <button
        type="button"
        class="flex w-full items-center justify-center gap-2 rounded-full bg-sorriso-yellow py-3.5 text-sm font-black text-sorriso-navy shadow-[0_12px_30px_-12px_rgba(11,31,43,0.5)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        @click="triggerBooking()"
      >
        <CalendarCheck class="h-4 w-4" />
        <span>{{ $t('home.hero.ctaPrimary') }}</span>
      </button>
    </div>

    <!-- ACCESSIBLE BOOKING MODAL / BOTTOM SHEET (All CTAs open this) -->
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="bookingSheetOpen"
        class="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-sm lg:items-center lg:p-6"
        @click.self="bookingSheetOpen = false"
      >
        <div
          ref="dialogEl"
          role="dialog"
          aria-modal="true"
          aria-labelledby="home-booking-dialog-title"
          class="max-h-[92dvh] w-full overflow-y-auto rounded-t-[2rem] bg-sorriso-navy p-2 lg:max-w-lg lg:rounded-[2rem]"
        >
          <HomeBookingPanel in-sheet />
        </div>
      </div>
    </Transition>
  </div>
</template>
