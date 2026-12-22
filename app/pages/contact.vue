<script setup lang="ts">
const { t, tm } = useI18n()
definePageMeta({ layout: 'home' })

const meta = computed(() => {
  const pages = tm('s2.pages') as Record<string, { title?: string, kicker?: string, h1?: string }>
  return pages?.contact || {}
})

useSeoMeta({
  title: () => meta.value.title || t('s2.visit_title'),
  description: () => t('s2.hero_sub'),
})
</script>

<template>
  <div>
    <S2PageHero
      :kicker="meta.kicker || t('s2.visit_kicker')"
      :title="meta.h1 || t('s2.visit_title')"
      :lead="t('s2.hero_sub')"
      media="/images/reception-2.webp"
    />
    <S2Visit :with-map="true" :with-head="false" />
    <S2BookingBand />
  </div>
</template>
