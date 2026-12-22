<script setup lang="ts">
definePageMeta({ layout: 'home' })
const { t } = useI18n()
useSeoMeta({ title: () => t('s2.about_title'), description: () => t('s2.about_body') })
</script>

<template>
  <div>
    <S2PageHero
      :kicker="t('s2.about_kicker')"
      :title="t('s2.about_title')"
      :lead="t('s2.about_body')"
      media="/images/reception-1.webp"
    />
    <S2Approach />
    <S2Vision />
  </div>
</template>
