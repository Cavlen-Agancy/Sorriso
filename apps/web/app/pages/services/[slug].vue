<script setup lang="ts">
const localePath = useLocalePath()
definePageMeta({ layout: 'home' })
const { t, locale } = useI18n()
const route = useRoute()
const slug = String(route.params.slug)

interface ServiceDto {
  slug: string
  nameAr: string
  nameEn: string
  descriptionAr: string | null
  descriptionEn: string | null
  durationMinutes: number
  price: number | null
}

const { data } = await useApiFetch<{ service: ServiceDto }>(`/public/services/${slug}`).catch(() => ({ data: null }) as never)

if (!data.value?.service) {
  throw createError({ statusCode: 404, statusMessage: 'Service not found', fatal: true })
}

const service = computed(() => data.value!.service)
const title = computed(() => (locale.value === 'ar' ? service.value.nameAr : service.value.nameEn))
const description = computed(() => (locale.value === 'ar' ? service.value.descriptionAr : service.value.descriptionEn) || '')

useSeoMeta({ title: () => `${title.value} | ${t('s2.brandName')}`, description: () => description.value ,
  ogTitle: () => `${title.value} | ${t('s2.brandName')}`,
  ogDescription: () => description.value,
  ogImage: () => `${useRuntimeConfig().public.siteUrl}/og-cover.jpg`,
  twitterCard: 'summary_large_image',
})
</script>

<template>
  <div>
    <S2PageHero :kicker="t('s2.services_kicker')" :title="title" :lead="description" />
    <section class="section rule">
      <div class="shell">
        <div class="bk-summary" style="max-width:520px">
          <dl>
            <dt>{{ t('book.duration') }}</dt>
            <dd>{{ service.durationMinutes }} {{ t('book.minutes') }}</dd>
          </dl>
        </div>
        <div style="margin-top:24px">
          <NuxtLink class="btn btn-primary" :to="localePath(`/booking/${service.slug}`)">{{ t('s2.cta') }}</NuxtLink>
        </div>
      </div>
    </section>
  </div>
</template>
