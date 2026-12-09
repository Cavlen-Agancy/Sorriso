<script setup lang="ts">

const images = [
  '/images/landing/team-1.webp',
  '/images/landing/team-2.webp',
  '/images/landing/team-3.webp',
]
</script>

<template>
  <section id="team" class="scroll-mt-20 bg-sand py-14 sm:py-20">
    <div class="mx-auto w-full max-w-[1200px] px-5 sm:px-8">
      <div class="grid items-end gap-6 lg:grid-cols-12">
        <div class="lg:col-span-7">
          <p class="flex items-center gap-2 text-sm font-bold text-brand-blue">
            <span class="h-1.5 w-1.5 rounded-full bg-sorriso-yellow" aria-hidden="true" />
            {{ $t('home.team.eyebrow') }}
          </p>
          <h2 class="mt-4 text-[clamp(1.7rem,3.1vw,2.6rem)] font-black leading-[1.3] text-ink">
            {{ $t('home.team.title') }}
          </h2>
        </div>
        <div class="flex items-end justify-between gap-6 lg:col-span-5 lg:justify-end">
          <p class="text-[15px] leading-[1.9] text-ink/60">
            {{ $t('home.team.subtitle') }}
          </p>
        </div>
      </div>

      <div class="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <article
          v-for="idx in [0, 1, 2]"
          :key="idx"
          class="overflow-hidden rounded-3xl bg-paper p-3 shadow-[0_20px_45px_-32px_rgba(15,35,48,0.45)]"
        >
          <div class="relative overflow-hidden rounded-2xl">
            <!-- REPLACE: temporary Pexels portrait. Swap for the real doctor's photo. -->
            <img
              :src="images[idx]"
              :alt="$t(`home.team.cards.${idx}.imageAlt`)"
              class="aspect-[4/3] w-full object-cover"
              loading="lazy"
              decoding="async"
              width="900"
              height="675"
            >
            <span class="absolute start-2 top-2 rounded-full bg-ink/70 px-2.5 py-1 text-[10px] font-bold text-paper">
              {{ $t('home.team.photoNote') }}
            </span>
          </div>

          <div class="px-3 pb-3 pt-5 text-center">
            <h3 class="text-lg font-extrabold leading-snug text-ink">
              {{ $t(`home.team.cards.${idx}.specialty`) }}
            </h3>
            <p class="mt-2 text-[13px] text-ink/50">
              {{ $t(`home.team.cards.${idx}.note`) }}
            </p>
          </div>
        </article>
      </div>

    </div>
  </section>
</template>
