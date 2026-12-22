<script setup lang="ts">
const { t, tm } = useI18n()
definePageMeta({ layout: 'home' })

const meta = computed(() => {
  const pages = tm('s2.pages') as Record<string, { title?: string, kicker?: string, h1?: string }>
  return pages?.about || {}
})

useSeoMeta({
  title: () => meta.value.title || t('s2.about_title'),
  description: () => t('s2.about_body'),
})
</script>

<template>
  <div>
    <S2PageHero :kicker="meta.kicker || t('s2.about_kicker')" :title="meta.h1 || t('s2.about_title')" :lead="t('s2.about_body')" />
    <S2Approach />
    <S2Vision />
  </div>
</template>
