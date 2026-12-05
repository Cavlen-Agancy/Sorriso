<script setup lang="ts">
import { Users, Cpu, HeartHandshake, MessageCircle } from 'lucide-vue-next'

const pillarIcons = [Users, Cpu, HeartHandshake, MessageCircle]
const countEl = ref<HTMLElement | null>(null)

defineExpose({ countEl })
</script>

<template>
  <section
    id="experience"
    data-theme-band="dark"
    class="relative overflow-hidden bg-sorriso-navy pb-24 pt-20 text-sorriso-ivory sm:pb-32 sm:pt-28"
  >
    <!-- Soft curved U-wave divider from Ivory into Navy -->
    <div class="pointer-events-none absolute inset-x-0 top-0 -translate-y-px overflow-hidden leading-none" aria-hidden="true">
      <svg class="block h-10 w-full sm:h-14" viewBox="0 0 1440 80" preserveAspectRatio="none">
        <path d="M0,0 L1440,0 L1440,18 C1080,82 360,82 0,18 Z" fill="#f7f4ec" />
      </svg>
    </div>

    <div class="relative z-20 mx-auto max-w-6xl px-4 pt-6 sm:px-6">
      <div class="grid items-center gap-10 lg:grid-cols-12">
        <div class="lg:col-span-7">
          <span class="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-extrabold text-sorriso-yellow">
            {{ $t('home.experience.eyebrow') }}
          </span>

          <h2 class="home-h2 js-word-reveal mt-5 text-white">
            <span
              v-for="(word, idx) in splitArabicWords($t('home.experience.title'))"
              :key="idx"
              class="word-mask"
            >
              <span class="word-inner">{{ word }}</span>&nbsp;
            </span>
          </h2>

          <p class="home-body mt-4 max-w-2xl text-sorriso-mist/85">
            {{ $t('home.experience.subtitle') }}
          </p>
        </div>

        <div class="lg:col-span-5">
          <div class="rounded-[32px] border border-white/15 bg-sorriso-ink/60 p-8 text-center shadow-2xl">
            <div class="inline-flex items-baseline justify-center gap-2">
              <span
                ref="countEl"
                data-count-target="10"
                class="text-7xl font-black leading-none text-sorriso-yellow sm:text-8xl"
              >
                10
              </span>
            </div>
            <p class="mt-3 text-base font-bold text-white sm:text-lg">
              {{ $t('home.experience.numberLabel') }}
            </p>
          </div>
        </div>
      </div>

      <!-- 4 Rounded Tonal Pillars -->
      <div class="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div
          v-for="(icon, idx) in pillarIcons"
          :key="idx"
          class="reveal rounded-3xl border border-white/10 bg-white/[0.06] p-6 transition-colors duration-200 hover:bg-white/[0.1]"
        >
          <div class="flex h-12 w-12 items-center justify-center rounded-2xl bg-sorriso-yellow/15 text-sorriso-yellow">
            <component :is="icon" class="h-6 w-6" />
          </div>
          <h3 class="mt-5 text-lg font-extrabold text-white">
            {{ $t(`home.experience.pillars.${idx}.title`) }}
          </h3>
          <p class="mt-2.5 text-sm leading-relaxed text-sorriso-mist/80">
            {{ $t(`home.experience.pillars.${idx}.desc`) }}
          </p>
        </div>
      </div>
    </div>

    <!-- Soft curved U-wave divider from Navy into Mist -->
    <div class="pointer-events-none absolute inset-x-0 bottom-0 translate-y-px overflow-hidden leading-none" aria-hidden="true">
      <svg class="block h-10 w-full sm:h-14" viewBox="0 0 1440 80" preserveAspectRatio="none">
        <path d="M0,80 L1440,80 L1440,60 C1080,0 360,0 0,60 Z" fill="#eaf2f6" />
      </svg>
    </div>
  </section>
</template>
