<script setup lang="ts">
definePageMeta({ layout: 'home' })
const { t } = useI18n()
useSeoMeta({ title: () => t('s2.visit_title'), description: () => t('s2.hero_sub') ,
  ogTitle: () => t('s2.visit_title'),
  ogDescription: () => t('s2.visit_lead'),
  twitterCard: 'summary_large_image',
})
</script>

<template>
  <div>
    <S2PageHero
      :kicker="t('s2.visit_kicker')"
      :title="t('s2.visit_title')"
      :lead="t('s2.visit_lead')"
      media="/images/clinic/waiting.webp"
    />
    <S2Visit :with-map="true" :with-head="false" />
  </div>
</template>
