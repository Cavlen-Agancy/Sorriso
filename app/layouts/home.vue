<script setup lang="ts">
useHead({
  link: [
    { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
    { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
    {
      rel: 'stylesheet',
      href: 'https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;800;900&display=swap',
    },
  ],
})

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
  <div class="home-theme relative min-h-[100dvh] bg-sorriso-ink text-sorriso-ivory" dir="rtl">
    <a
      href="#home-main-content"
      class="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-sorriso-yellow focus:px-5 focus:py-2.5 focus:text-sm focus:font-extrabold focus:text-sorriso-ink focus:shadow-lg"
    >
      {{ $t('home.nav.skipToContent') }}
    </a>

    <HomeHeader :over-light="isOverLight" />

    <main id="home-main-content">
      <slot />
    </main>

    <HomeFooter />
  </div>
</template>
