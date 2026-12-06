<script setup lang="ts">
const ratingEl = ref<HTMLElement | null>(null)

defineExpose({ ratingEl })
</script>

<template>
  <section
    id="rating"
    data-theme-band="light"
    class="relative overflow-hidden bg-sorriso-ivory py-16 text-sorriso-ink sm:py-20"
  >
    <div class="relative z-20 mx-auto max-w-6xl px-4 sm:px-6">
      <div class="relative overflow-hidden rounded-[36px] border border-sorriso-navy/10 bg-white p-8 shadow-[0_24px_60px_-24px_rgba(11,31,43,0.14)] sm:p-14">
        <!-- Soft organic circular background accents -->
        <div
          class="pointer-events-none -left-24 -top-24 absolute h-72 w-72 rounded-full bg-sorriso-mist/80"
          aria-hidden="true"
        />
        <div
          class="pointer-events-none -bottom-24 -right-24 absolute h-64 w-64 rounded-full bg-sorriso-yellow/15"
          aria-hidden="true"
        />

        <div class="relative grid items-center gap-10 lg:grid-cols-12">
          <div class="text-center lg:col-span-5 lg:text-right">
            <span class="inline-flex items-center gap-2 rounded-full bg-sorriso-mist px-4 py-1.5 text-xs font-extrabold text-sorriso-blue">
              {{ $t('home.rating.eyebrow') }}
            </span>

            <div class="mt-6 flex items-baseline justify-center gap-2 lg:justify-start">
              <span
                ref="ratingEl"
                data-rating-target="4.7"
                class="text-7xl font-black leading-none text-sorriso-ink sm:text-8xl"
              >
                4.7
              </span>
              <span class="text-xl font-bold text-sorriso-navy/60">
                {{ $t('home.rating.outOf') }}
              </span>
            </div>

            <!-- 5 Crisp SVG Stars -->
            <div class="mt-4 flex items-center justify-center gap-1.5 lg:justify-start" aria-label="4.7 من 5 نجوم">
              <svg
                v-for="star in 5"
                :key="star"
                class="h-6 w-6 text-sorriso-yellow"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M12 2.5l2.85 5.77 6.37.93-4.61 4.49 1.09 6.35L12 17.04l-5.7 3 1.09-6.35L2.78 9.2l6.37-.93L12 2.5z" />
              </svg>
            </div>

            <p class="mt-3 text-sm font-extrabold text-sorriso-blue">
              {{ $t('home.rating.reviewsCount') }}
            </p>
          </div>

          <div class="space-y-4 lg:col-span-7">
            <h2 class="home-h2 js-word-reveal text-sorriso-ink">
              <span
                v-for="(word, idx) in splitArabicWords($t('home.rating.title'))"
                :key="idx"
                class="word-mask"
              >
                <span class="word-inner">{{ word }}</span>&nbsp;
              </span>
            </h2>
            <p class="home-body text-sorriso-navy/80">
              {{ $t('home.rating.subtitle') }}
            </p>

            <!-- Conditional Reviews Slider: hidden cleanly until real REVIEWS[] are supplied -->
            <div v-if="REVIEWS.length > 0" class="mt-6 grid gap-4 sm:grid-cols-2">
              <blockquote
                v-for="review in REVIEWS"
                :key="review.id"
                class="rounded-3xl bg-sorriso-mist/60 p-5 text-sm text-sorriso-ink"
              >
                <p class="leading-relaxed">{{ review.text }}</p>
                <footer class="mt-3 font-extrabold text-sorriso-blue">
                  {{ review.author }}
                </footer>
              </blockquote>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
