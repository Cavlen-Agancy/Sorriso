<script setup lang="ts">
definePageMeta({ layout: 'home' })
const { t, locale } = useI18n()

interface ServiceDto { slug: string, nameAr: string, nameEn: string, descriptionAr: string | null, descriptionEn: string | null }

const { data } = await useApiFetch<{ services: ServiceDto[] }>('/public/services')

const services = computed(() =>
  (data.value?.services ?? []).map((s) => ({
    slug: s.slug,
    title: locale.value === 'ar' ? s.nameAr : s.nameEn,
    desc: (locale.value === 'ar' ? s.descriptionAr : s.descriptionEn) || '',
  })),
)

useSeoMeta({
  title: () => t('home.meta.title'),
  description: () => t('home.meta.description'),
  ogTitle: () => t('home.meta.title'),
  ogDescription: () => t('home.meta.description'),
  ogImage: () => `${useRuntimeConfig().public.siteUrl}/og-cover.jpg`,
  twitterCard: 'summary_large_image',
})
</script>

<template>
  <div class="s2-page relative overflow-x-clip pb-16 lg:pb-0">
    <S2Hero />
    <S2TeamCount />
    <S2Proof />
    <S2Services :services="services" :limit="6" />
    <S2Films />
    <S2Approach />
    <S2Vision />
    <S2Visit />
    <S2BookingBand />
  </div>
</template>
