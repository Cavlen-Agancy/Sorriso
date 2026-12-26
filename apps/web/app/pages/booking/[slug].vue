<script setup lang="ts">
definePageMeta({ layout: 'home' })
const { t } = useI18n()
const route = useRoute()
const slug = computed(() => String(route.params.slug))
useSeoMeta({ title: () => t('book.title'), description: () => t('book.lead') ,
  ogTitle: () => t('book.title'),
  ogDescription: () => t('book.lead'),
  ogImage: () => `${useRuntimeConfig().public.siteUrl}/og-cover.jpg`,
  twitterCard: 'summary_large_image',
})
</script>

<template>
  <div>
    <BookingFlow :initial-slug="slug" />
    <S2BookingBand />
  </div>
</template>
