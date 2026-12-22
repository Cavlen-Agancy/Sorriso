<script setup lang="ts">
const { locale } = useI18n()
const direction = computed(() => (locale.value === 'ar' ? 'rtl' : 'ltr'))

// Every CTA on the public site opens the booking flow at /booking.
provide('homeBookingTrigger', (slug?: string) => {
  navigateTo(slug ? `/booking?service=${slug}` : '/booking')
})
</script>

<template>
  <div class="s2 relative min-h-[100dvh] bg-paper text-ink" :dir="direction">
    <a
      href="#main-content"
      class="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[100] focus:rounded focus:bg-yellow focus:px-5 focus:py-2.5 focus:text-sm focus:font-bold focus:text-ink"
    >
      {{ $t('s2.navHome') }}
    </a>
    <S2Header />
    <AppTracking />
    <main id="main-content">
      <slot />
    </main>
    <S2MobileBar />
    <S2Footer />
    <AppConsentBanner />
  </div>
</template>
