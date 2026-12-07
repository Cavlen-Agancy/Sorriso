<script setup lang="ts">
import { REVIEWS } from '~/composables/useHomeClinic'

const score = '4.7'
</script>

<template>
  <section id="rating" data-theme-band="light" class="scroll-mt-20 bg-sand py-14 sm:py-20">
    <div class="mx-auto w-full max-w-[1200px] px-5 sm:px-8">
      <div class="grid items-center gap-8 lg:grid-cols-12">
        <div class="lg:col-span-7">
          <p class="flex items-center gap-2 text-sm font-bold text-brand-blue">
            <span class="h-1.5 w-1.5 rounded-full bg-sorriso-yellow" aria-hidden="true" />
            {{ $t('home.rating.eyebrow') }}
          </p>
          <h2 class="mt-4 text-[clamp(1.7rem,3.1vw,2.6rem)] font-black leading-[1.3] text-ink">
            {{ $t('home.rating.title') }}
          </h2>
        </div>

        <div class="lg:col-span-5">
          <div class="inline-flex w-full items-center gap-4 rounded-2xl bg-paper px-5 py-4 shadow-[0_18px_40px_-32px_rgba(15,35,48,0.5)] sm:w-auto">
            <div>
              <div class="flex items-center gap-0.5 text-sorriso-yellow" aria-hidden="true">
                <svg v-for="star in 5" :key="star" class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2.5l2.85 5.77 6.37.93-4.61 4.49 1.09 6.35L12 17.04l-5.7 3 1.09-6.35L2.78 9.2l6.37-.93L12 2.5z" />
                </svg>
              </div>
              <p class="mt-1 text-[12px] font-semibold text-ink/50">
                {{ $t('home.hero.ratingPillCount') }}
              </p>
            </div>
            <div class="border-s border-line ps-4">
              <p class="text-4xl font-black leading-none text-ink">
                {{ score }}
              </p>
              <p class="mt-1 text-[11px] font-semibold text-ink/40">
                {{ $t('home.rating.outOf') }}
              </p>
            </div>
          </div>
        </div>
      </div>

      <!-- Written reviews stay hidden until real, client-confirmed Google reviews are supplied. -->
      <div v-if="REVIEWS.length > 0" class="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <blockquote
          v-for="review in REVIEWS"
          :key="review.id"
          class="flex flex-col justify-between rounded-2xl bg-paper p-6 shadow-[0_18px_40px_-34px_rgba(15,35,48,0.5)]"
        >
          <p class="text-[14px] leading-[1.95] text-ink/75">
            {{ review.text }}
          </p>
          <footer class="mt-5 flex items-center gap-3">
            <span class="flex h-9 w-9 items-center justify-center rounded-full bg-brand-blue/10 text-xs font-black text-brand-blue">
              {{ review.author.slice(0, 1) }}
            </span>
            <span class="text-[13px] font-bold text-ink">
              {{ review.author }}
            </span>
          </footer>
        </blockquote>
      </div>
    </div>
  </section>
</template>
