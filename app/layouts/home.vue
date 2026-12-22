<script setup lang="ts">
const { data: marketingPublic } = await useAsyncData('marketing-public-config', () =>
  $fetch<{ platforms: Record<string, { id: string, events: Record<string, boolean>, options?: Record<string, string> }> }>('/api/marketing/public-config')
    .then(v => v ?? null)
    .catch(() => ({ platforms: {} })),
)

const route = useRoute()
const isHome = computed(() => route.path === '/')
const { locale } = useI18n()
const direction = computed(() => (locale.value === 'ar' ? 'rtl' : 'ltr'))

const layoutRoot = ref<HTMLElement | null>(null)
useScrollReveal(layoutRoot)

const isOverLight = ref(false)
const bookingSheetOpen = ref(false)
const selectedServiceSlug = ref<string | null>(null)

provide('homeOverLight', isOverLight)
provide('homeBookingTrigger', (serviceSlug?: string) => {
  if (serviceSlug) {
    selectedServiceSlug.value = serviceSlug
  }
  bookingSheetOpen.value = true
})
provide('homeBookingSheetOpen', bookingSheetOpen)
provide('homeSelectedServiceSlug', selectedServiceSlug)
</script>

<template>
  <div ref="layoutRoot" class="s2 relative min-h-[100dvh] bg-paper text-ink" :dir="direction">
    <a
      href="#home-main-content"
      class="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-sorriso-yellow focus:px-5 focus:py-2.5 focus:text-sm focus:font-extrabold focus:text-sorriso-ink focus:shadow-lg"
    >
      {{ $t('home.nav.skipToContent') }}
    </a>

    <S2Header />

    <AppMarketingPixels v-if="!isHome" :platforms="marketingPublic?.platforms || {}" />

    <main id="home-main-content">
      <slot />
    </main>

    <S2MobileBar />
    <S2Footer />
    <AppConsentBanner v-if="!isHome" />
  </div>
</template>
