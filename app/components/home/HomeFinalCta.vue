<script setup lang="ts">
import { MapPin, ArrowLeft } from 'lucide-vue-next'

const triggerBooking = inject<(serviceSlug?: string) => void>('homeBookingTrigger', () => {})
</script>

<template>
  <section
    id="final-cta"
    data-theme-band="dark"
    class="home-motif-smile relative overflow-hidden bg-sorriso-ink pb-20 pt-24 text-center text-sorriso-ivory sm:pb-28 sm:pt-32"
  >
    <!-- Soft curved U-wave transition from Ivory into Ink -->
    <div class="pointer-events-none absolute inset-x-0 top-0 -translate-y-px overflow-hidden leading-none" aria-hidden="true">
      <svg class="block h-10 w-full sm:h-14" viewBox="0 0 1440 80" preserveAspectRatio="none">
        <path d="M0,0 L1440,0 L1440,18 C1080,82 360,82 0,18 Z" fill="#f7f4ec" />
      </svg>
    </div>

    <div class="relative z-20 mx-auto max-w-4xl px-4 pt-6 sm:px-6">
      <span class="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-extrabold text-sorriso-yellow">
        {{ $t('home.finalCta.eyebrow') }}
      </span>

      <h2 class="home-h1 js-word-reveal mt-6 text-white">
        <span
          v-for="(word, idx) in splitArabicWords($t('home.finalCta.title'))"
          :key="idx"
          class="word-mask"
        >
          <span class="word-inner">{{ word }}</span>&nbsp;
        </span>
      </h2>

      <p class="home-body mx-auto mt-4 max-w-xl text-sorriso-mist/85">
        {{ $t('home.finalCta.subtitle') }}
      </p>

      <!-- Pulsing Yellow CTA cupped gracefully by a local closing smile arc -->
      <div class="relative mt-10 inline-flex flex-col items-center">
        <button
          type="button"
          class="home-cta-pulse relative z-10 inline-flex items-center gap-3 rounded-full bg-sorriso-yellow px-9 py-4 text-base font-black text-sorriso-ink transition-transform duration-150 hover:-translate-y-0.5 sm:px-11 sm:py-5 sm:text-lg"
          @click="triggerBooking()"
        >
          <span>{{ $t('home.finalCta.button') }}</span>
          <ArrowLeft class="h-5 w-5" />
        </button>

        <svg
          class="-mt-3 h-10 w-72 text-sorriso-yellow opacity-85"
          viewBox="0 0 280 46"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M16 8 C72 42, 208 42, 264 8"
            stroke="currentColor"
            stroke-width="3.5"
            stroke-linecap="round"
          />
        </svg>
      </div>

      <div class="mt-6 flex items-center justify-center gap-2 text-sm font-semibold text-sorriso-mist/80">
        <MapPin class="h-4 w-4 text-sorriso-yellow" />
        <span>{{ $t('home.finalCta.address') }}</span>
      </div>
    </div>
  </section>
</template>
