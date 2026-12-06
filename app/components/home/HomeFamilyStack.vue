<script setup lang="ts">
import { Baby, Sparkles, ShieldCheck, ArrowLeft, Camera } from 'lucide-vue-next'

const triggerBooking = inject<(serviceSlug?: string) => void>('homeBookingTrigger', () => {})

const cardMeta = [
  {
    id: 'kids',
    icon: Baby,
    surfaceClass: 'bg-white border-sorriso-navy/10',
    visualGradient: 'from-sorriso-mist via-[#dcecf4] to-[#fcce0c]/25',
    badgeClass: 'bg-sorriso-blue/10 text-sorriso-blue',
  },
  {
    id: 'adults',
    icon: Sparkles,
    surfaceClass: 'bg-[#f1ede2] border-sorriso-navy/10',
    visualGradient: 'from-sorriso-navy via-sorriso-blue to-[#2f84b3]',
    badgeClass: 'bg-sorriso-navy/10 text-sorriso-navy',
  },
  {
    id: 'seniors',
    icon: ShieldCheck,
    surfaceClass: 'bg-sorriso-mist border-sorriso-blue/15',
    visualGradient: 'from-[#163a4d] via-[#1f5675] to-[#0b1f2b]',
    badgeClass: 'bg-sorriso-yellow/35 text-sorriso-ink',
  },
]
</script>

<template>
  <section
    id="care"
    data-theme-band="light"
    class="home-motif-tooth-light relative bg-sorriso-ivory pb-20 pt-16 text-sorriso-ink sm:pb-24 sm:pt-20"
  >
    <div class="relative z-20 mx-auto max-w-6xl px-4 sm:px-6">
      <div class="max-w-3xl">
        <span class="inline-flex items-center gap-2 rounded-full bg-sorriso-blue/10 px-4 py-1.5 text-xs font-extrabold text-sorriso-blue">
          <span class="h-2 w-2 rounded-full bg-sorriso-yellow" />
          {{ $t('home.family.eyebrow') }}
        </span>

        <h2 class="home-h2 js-word-reveal mt-5 text-sorriso-ink">
          <span
            v-for="(word, idx) in splitArabicWords($t('home.family.title'))"
            :key="idx"
            class="word-mask"
          >
            <span class="word-inner">{{ word }}</span>&nbsp;
          </span>
        </h2>

        <p class="home-body mt-4 text-sorriso-navy/80">
          {{ $t('home.family.subtitle') }}
        </p>
      </div>

      <!-- Sticky Stacking Rounded Cards -->
      <div class="mt-14 space-y-6 sm:space-y-8">
        <article
          v-for="(card, index) in cardMeta"
          :key="card.id"
          class="js-stack-card rounded-[32px] border p-6 shadow-[0_22px_50px_-24px_rgba(11,31,43,0.18)] transition-shadow duration-300 sm:p-10 lg:sticky"
          :class="card.surfaceClass"
          :style="{ top: `${96 + index * 22}px` }"
        >
          <div class="grid items-center gap-8 lg:grid-cols-12">
            <div class="space-y-5 lg:col-span-7">
              <div class="flex items-center gap-3">
                <span class="inline-flex rounded-full px-4 py-1 text-xs font-extrabold" :class="card.badgeClass">
                  {{ $t(`home.family.cards.${index}.tag`) }}
                </span>
                <span class="text-xs font-bold text-sorriso-navy/45">
                  0{{ index + 1 }}
                </span>
              </div>

              <h3 class="text-2xl font-black text-sorriso-ink sm:text-3xl">
                {{ $t(`home.family.cards.${index}.title`) }}
              </h3>

              <p class="home-body max-w-xl text-sorriso-navy/80">
                {{ $t(`home.family.cards.${index}.desc`) }}
              </p>

              <div class="pt-1">
                <button
                  type="button"
                  class="inline-flex items-center gap-2.5 rounded-full bg-sorriso-ink px-6 py-3 text-sm font-extrabold text-sorriso-ivory transition-transform duration-150 hover:-translate-y-0.5 hover:bg-sorriso-navy"
                  @click="triggerBooking($t(`home.family.cards.${index}.serviceSlug`))"
                >
                  <span>{{ $t('home.family.bookCard') }}</span>
                  <ArrowLeft class="h-4 w-4 text-sorriso-yellow" />
                </button>
              </div>
            </div>

            <!-- Rounded Media Slot with gradient + real clinic photo slot -->
            <div class="lg:col-span-5">
              <!-- REPLACE: real clinic photo -->
              <div
                class="relative flex aspect-[4/3] w-full flex-col items-center justify-center overflow-hidden rounded-3xl bg-gradient-to-br p-6"
                :class="card.visualGradient"
              >
                <div
                  class="flex h-20 w-20 items-center justify-center rounded-full shadow-inner"
                  :class="index === 0 ? 'bg-white text-sorriso-blue' : 'bg-white/15 text-sorriso-yellow'"
                >
                  <component :is="card.icon" class="h-10 w-10" />
                </div>

                <!-- Decorative subtle smile arc motif -->
                <svg class="mt-5 h-6 w-28 opacity-75" viewBox="0 0 120 30" fill="none" aria-hidden="true">
                  <path d="M12 6 C35 26 85 26 108 6" stroke="#fcce0c" stroke-width="3.5" stroke-linecap="round" />
                </svg>

                <span
                  class="mt-4 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-[11px] font-bold"
                  :class="index === 0 ? 'bg-sorriso-navy/10 text-sorriso-navy/70' : 'bg-white/10 text-white/80'"
                >
                  <Camera class="h-3.5 w-3.5" />
                  {{ $t('home.family.photoPlaceholder') }}
                </span>
              </div>
            </div>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>
