<script setup lang="ts">
const progressLineEl = ref<HTMLElement | null>(null)

defineExpose({ progressLineEl })
</script>

<template>
  <section
    id="first-visit"
    data-theme-band="light"
    class="relative bg-sorriso-mist py-16 text-sorriso-ink sm:py-20"
  >
    <div class="relative z-20 mx-auto max-w-6xl px-4 sm:px-6">
      <div class="mx-auto max-w-3xl text-center">
        <span class="inline-flex items-center gap-2 rounded-full bg-sorriso-blue/10 px-4 py-1.5 text-xs font-extrabold text-sorriso-blue">
          {{ $t('home.firstVisit.eyebrow') }}
        </span>

        <h2 class="home-h2 js-word-reveal mt-5 text-sorriso-ink">
          <span
            v-for="(word, idx) in splitArabicWords($t('home.firstVisit.title'))"
            :key="idx"
            class="word-mask"
          >
            <span class="word-inner">{{ word }}</span>&nbsp;
          </span>
        </h2>

        <p class="home-body mt-4 text-sorriso-navy/80">
          {{ $t('home.firstVisit.subtitle') }}
        </p>
      </div>

      <!-- Vertical Scroll-Filled Timeline -->
      <div class="relative mx-auto mt-14 max-w-3xl">
        <!-- Base Track -->
        <div
          class="absolute bottom-8 right-6 top-8 w-1 rounded-full bg-sorriso-navy/15 sm:right-8"
          aria-hidden="true"
        >
          <div
            ref="progressLineEl"
            class="h-full w-full origin-top rounded-full bg-sorriso-yellow"
          />
        </div>

        <ol class="space-y-6">
          <li
            v-for="idx in [0, 1, 2]"
            :key="idx"
            class="reveal relative flex items-start gap-5 sm:gap-7"
          >
            <div
              class="relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-4 border-sorriso-mist bg-sorriso-ink text-sm font-black text-sorriso-yellow shadow-md sm:h-16 sm:w-16 sm:text-base"
            >
              {{ $t(`home.firstVisit.steps.${idx}.num`) }}
            </div>

            <div class="flex-1 rounded-[28px] border border-sorriso-navy/10 bg-white p-6 shadow-[0_14px_34px_-18px_rgba(11,31,43,0.12)] sm:p-8">
              <h3 class="text-xl font-black text-sorriso-ink sm:text-2xl">
                {{ $t(`home.firstVisit.steps.${idx}.title`) }}
              </h3>
              <p class="home-body mt-2.5 text-sorriso-navy/80">
                {{ $t(`home.firstVisit.steps.${idx}.desc`) }}
              </p>
            </div>
          </li>
        </ol>
      </div>
    </div>
  </section>
</template>
