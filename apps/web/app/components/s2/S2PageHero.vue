<script setup lang="ts">
const props = withDefaults(defineProps<{ kicker?: string, title: string, lead?: string, media?: string }>(), { kicker: '', lead: '', media: '' })
const { t } = useI18n()

/** Each photo carries its own widths and alt text, so the hero band stays sharp. */
const PHOTOS: Record<string, { widths: number[]; height: number; alt: string }> = {
  '/images/clinic/exam-room.webp': { widths: [1600, 960, 640], height: 686, alt: 'img_exam' },
  '/images/clinic/waiting.webp': { widths: [480], height: 360, alt: 'img_waiting' },
  '/images/clinic/lobby.webp': { widths: [600], height: 400, alt: 'img_lobby' },
  '/images/reception-1.webp': { widths: [1280, 960, 640], height: 853, alt: 'img_hero_main' },
  '/images/reception-2.webp': { widths: [1280, 960, 640], height: 853, alt: 'img_hero_main' },
  '/images/reception-3.webp': { widths: [1280, 960, 640], height: 853, alt: 'img_clinic' },
}

const photo = computed(() => PHOTOS[props.media] ?? { widths: [], height: 853, alt: 'img_hero_main' })
const mediaWidth = computed(() => photo.value.widths[0] ?? 1280)
const mediaHeight = computed(() => photo.value.height)
const mediaAlt = computed(() => t(`s2.${photo.value.alt}`))
const srcset = computed(() => {
  const { widths } = photo.value
  if (!widths.length) return undefined
  return widths
    .map((w) => (w === widths[0] ? `${props.media} ${w}w` : `${props.media.replace(/\.webp$/, `-${w}.webp`)} ${w}w`))
    .join(', ')
})
</script>

<template>
  <section class="page-hero">
    <div class="shell">
      <span v-if="kicker" class="kicker">{{ kicker }}</span>
      <h1>{{ title }}</h1>
      <p v-if="lead" class="lead">{{ lead }}</p>
      <figure v-if="media" class="media page-hero-media">
        <picture>
          <source type="image/webp" sizes="(max-width: 860px) 92vw, 1160px" :srcset="srcset">
          <img :src="media" :width="mediaWidth" :height="mediaHeight" :alt="mediaAlt" fetchpriority="high" decoding="async">
        </picture>
      </figure>
    </div>
  </section>
</template>
