<script setup lang="ts">
const steps = [0, 1, 2]
</script>

<template>
  <section id="first-visit" class="scroll-mt-20 bg-paper py-14 sm:py-20">
    <div class="mx-auto w-full max-w-[1200px] px-5 sm:px-8">
      <div class="grid items-end gap-6 lg:grid-cols-12">
        <div class="lg:col-span-7">
          <p class="flex items-center gap-2 text-sm font-bold text-brand-blue">
            <span class="h-1.5 w-1.5 rounded-full bg-sorriso-yellow" aria-hidden="true" />
            {{ $t('home.steps.eyebrow') }}
          </p>
          <h2 class="mt-4 text-[clamp(1.7rem,3.1vw,2.6rem)] font-black leading-[1.3] text-ink">
            {{ $t('home.steps.title') }}
          </h2>
        </div>
        <p class="text-[15px] leading-[1.9] text-ink/60 lg:col-span-5">
          {{ $t('home.steps.subtitle') }}
        </p>
      </div>

      <div class="relative mt-12">
        <div
          class="pointer-events-none absolute inset-x-0 top-6 hidden border-t border-dashed border-ink/15 lg:block"
          aria-hidden="true"
        />

        <ol class="relative grid gap-10 lg:grid-cols-3 lg:gap-8">
          <li v-for="idx in steps" :key="idx" class="text-center">
            <span
              class="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-sorriso-yellow text-sm font-black text-ink shadow-[0_12px_24px_-16px_rgba(15,35,48,0.6)]"
            >
              {{ $t(`home.steps.items.${idx}.num`) }}
            </span>
            <h3 class="mt-5 text-lg font-extrabold text-ink">
              {{ $t(`home.steps.items.${idx}.title`) }}
            </h3>
            <p class="mx-auto mt-2 max-w-[22rem] text-[14px] leading-[1.9] text-ink/60">
              {{ $t(`home.steps.items.${idx}.desc`) }}
            </p>
          </li>
        </ol>
      </div>
    </div>
  </section>
</template>
