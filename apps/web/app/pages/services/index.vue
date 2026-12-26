<script setup lang="ts">
const localePath = useLocalePath()
definePageMeta({ layout: 'home' })
const { t, locale } = useI18n()

interface ServiceDto {
  id: string
  slug: string
  nameAr: string
  nameEn: string
  descriptionAr: string | null
  descriptionEn: string | null
  durationMinutes: number
  price: number | null
}

const { data } = await useApiFetch<{ services: ServiceDto[] }>('/public/services')
const services = computed(() => data.value?.services ?? [])

useSeoMeta({
  title: () => `${t('s2.navServices')} | ${t('s2.brandName')}`,
  description: () => t('s2.services_intro'),
  ogTitle: () => `${t('s2.navServices')} | ${t('s2.brandName')}`,
  ogDescription: () => t('s2.services_intro'),
  ogImage: () => `${useRuntimeConfig().public.siteUrl}/og-cover.jpg`,
  twitterCard: 'summary_large_image',
})
</script>

<template>
  <div>
    <S2PageHero :kicker="t('s2.services_kicker')" :title="t('s2.navServices')" :lead="t('s2.services_intro')" />
    <section class="section rule">
      <div class="shell">
        <div class="svc-grid">
          <NuxtLink
            v-for="(service, index) in services"
            :id="service.slug"
            :key="service.id"
            :to="localePath(`/booking/${service.slug}`)"
            class="svc"
          >
            <span class="svc-num">{{ String(index + 1).padStart(2, '0') }}</span>
            <div>
              <h3>{{ locale === 'ar' ? service.nameAr : service.nameEn }}</h3>
              <p>{{ (locale === 'ar' ? service.descriptionAr : service.descriptionEn) || '' }}</p>
              <span class="bk-meta">{{ service.durationMinutes }} {{ t('book.minutes') }}</span>
            </div>
          </NuxtLink>
        </div>
      </div>
    </section>
    <S2Cta />
  </div>
</template>
