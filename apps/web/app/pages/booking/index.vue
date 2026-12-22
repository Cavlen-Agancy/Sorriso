<script setup lang="ts">
definePageMeta({ layout: 'home' })
const { t } = useI18n()
const route = useRoute()
const initialSlug = computed(() => (typeof route.query.service === 'string' ? route.query.service : undefined))
useSeoMeta({ title: () => t('book.title'), description: () => t('book.lead') })
</script>

<template>
  <div>
    <BookingFlow :initial-slug="initialSlug" />
    <S2BookingBand />
  </div>
</template>
