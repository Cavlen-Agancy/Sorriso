<script setup lang="ts">
const localePath = useLocalePath()
const { locale } = useI18n()
const direction = computed(() => (locale.value === 'ar' ? 'rtl' : 'ltr'))

// The document itself follows the chosen language, so the scroll bar, focus
// order and any portal sit on the right side in Arabic and the left in English.
useHead({
  // Set before first paint so a revealed section never flashes its final state
  // first. The observer in plugins/motion.client.ts removes it when motion is
  // reduced or unavailable.
  script: [
    {
      tagPosition: 'head',
      innerHTML: "if(!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('motion-ready')",
    },
  ],
  htmlAttrs: {
    lang: computed(() => (locale.value === 'ar' ? 'ar' : 'en')),
    dir: computed(() => direction.value),
  },
})

// Every CTA on the public site opens the booking flow at /booking.
provide('homeBookingTrigger', (slug?: string) => {
  navigateTo(localePath(slug ? `/booking?service=${slug}` : '/booking'))
})
</script>

<template>
  <div class="s2 relative min-h-[100dvh] bg-paper text-ink" :dir="direction" data-motion>
    <a
      href="#main-content"
      class="skip-link"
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
