<script setup lang="ts">
withDefaults(defineProps<{ kicker?: string, title: string, lead?: string, media?: string }>(), { kicker: '', lead: '', media: '' })
const { t } = useI18n()
</script>

<template>
  <section class="page-hero">
    <div class="shell">
      <span v-if="kicker" class="kicker">{{ kicker }}</span>
      <h1>{{ title }}</h1>
      <p v-if="lead" class="lead">{{ lead }}</p>
      <figure v-if="media" class="media page-hero-media">
        <picture>
          <source v-if="media === '/images/reception-1.webp'" type="image/webp" sizes="(max-width: 860px) 92vw, 640px" srcset="/images/reception-1-640.webp 640w, /images/reception-1-960.webp 960w, /images/reception-1.webp 1280w">
          <source v-else-if="media === '/images/reception-2.webp'" type="image/webp" sizes="(max-width: 860px) 92vw, 640px" srcset="/images/reception-2-640.webp 640w, /images/reception-2-960.webp 960w, /images/reception-2.webp 1280w">
          <img :src="media" width="1280" height="853" :alt="t('s2.img_hero_main')" fetchpriority="high" decoding="async">
        </picture>
      </figure>
    </div>
  </section>
</template>
