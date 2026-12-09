<script setup lang="ts">
import { ChevronLeft } from 'lucide-vue-next'

const triggerBooking = inject<(serviceSlug?: string) => void>('homeBookingTrigger', () => {})

const rows = [
  { key: 0, image: '/images/landing/care-kids.webp', bg: 'bg-paper', flip: false, service: 'kids-dentistry' },
  { key: 1, image: '/images/landing/care-adults.webp', bg: 'bg-sand', flip: true, service: 'dental-filling' },
  { key: 2, image: '/images/landing/care-seniors.webp', bg: 'bg-sand', flip: false, service: 'dental-checkup' },
]
</script>

<template>
  <section id="care" class="scroll-mt-20 bg-paper">
    <div class="mx-auto w-full max-w-[1200px] px-5 pt-14 sm:px-8 lg:pt-20">
      <div class="grid items-end gap-6 border-b border-line pb-8 lg:grid-cols-12">
        <div class="lg:col-span-7">
          <h2 class="text-[clamp(1.7rem,3.1vw,2.6rem)] font-black leading-[1.3] text-ink">
            {{ $t('home.care.title') }}
          </h2>
        </div>
        <p class="text-[15px] leading-[1.9] text-ink/60 lg:col-span-5">
          {{ $t('home.care.subtitle') }}
        </p>
      </div>
    </div>

    <div class="mt-10">
      <article
        v-for="row in rows"
        :key="row.key"
        class="grid items-stretch lg:grid-cols-2"
        :class="row.bg"
      >
        <!-- Image (bleeds to the page edge) -->
        <div
          class="relative min-h-[280px] overflow-hidden lg:min-h-[500px]"
          :class="row.flip ? 'lg:order-1' : 'lg:order-2'"
        >
          <!-- REPLACE: temporary Pexels photo. Swap for a real clinic photo. -->
          <img
            :src="row.image"
            :alt="$t(`home.care.cards.${row.key}.imageAlt`)"
            class="h-full w-full object-cover"
            loading="lazy"
            decoding="async"
            width="1400"
            height="720"
          >
        </div>

        <!-- Copy -->
        <div
          class="flex flex-col justify-center px-5 py-12 sm:px-10 lg:px-16 lg:py-16"
          :class="row.flip ? 'lg:order-2' : 'lg:order-1'"
        >
          <div class="mx-auto w-full max-w-[420px]">
            <div class="flex items-center justify-between gap-4">
              <span class="inline-flex items-center gap-2 rounded-full bg-brand-blue/10 px-4 py-1.5 text-xs font-extrabold text-brand-blue">
                {{ $t(`home.care.cards.${row.key}.tag`) }}
              </span>
              <span class="text-xs font-bold tracking-[0.2em] text-ink/25" aria-hidden="true">
                0{{ row.key + 1 }}
              </span>
            </div>

            <h3 class="mt-5 text-[clamp(1.5rem,2.4vw,2rem)] font-black leading-snug text-ink">
              {{ $t(`home.care.cards.${row.key}.title`) }}
            </h3>

            <p class="mt-3 text-[15px] leading-[1.95] text-ink/65">
              {{ $t(`home.care.cards.${row.key}.desc`) }}
            </p>

            <div class="mt-6 flex flex-wrap items-center gap-4">
              <button
                type="button"
                class="inline-flex items-center gap-1.5 border-b-2 border-sorriso-yellow pb-1 text-sm font-bold text-ink transition-colors hover:text-brand-blue focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-blue"
                @click="triggerBooking(row.service)"
              >
                <ChevronLeft class="h-4 w-4" aria-hidden="true" />
                {{ $t(`home.care.cards.${row.key}.cta`) }}
              </button>
            </div>
          </div>
        </div>
      </article>
    </div>
  </section>
</template>
