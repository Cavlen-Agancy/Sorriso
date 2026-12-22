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
        <img :src="media" width="1280" height="853" :alt="t('s2.img_hero_main')" decoding="async">
      </figure>
    </div>
  </section>
</template>
