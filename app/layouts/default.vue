<script setup lang="ts">
const route = useRoute()
const { locale, setLocale } = useI18n()
if (locale.value !== 'ar') {
  await setLocale('ar')
}
onMounted(() => {
  if (locale.value !== 'ar') {
    setLocale('ar')
  }
})
const { data: marketingPublic } = await useAsyncData('marketing-public-config', () =>
  $fetch<{ platforms: Record<string, { id: string, events: Record<string, boolean>, options?: Record<string, string> }> }>('/api/marketing/public-config')
    .then(v => v ?? null)
    .catch(() => ({ platforms: {} })),
)
const isAdminRoute = computed(() =>
  route.path.replace(/^\/(en|de)(?=\/|$)/, '').startsWith('/admin'),
)
const isAdminLoginRoute = computed(() =>
  route.path.replace(/^\/(en|de)(?=\/|$)/, '') === '/admin/login',
)
</script>

<template>
  <div class="min-h-[100dvh] bg-paper text-ink dark:bg-bg dark:text-white">
    <AppMarketingPixels v-if="!isAdminRoute" :platforms="marketingPublic?.platforms || {}" />
    <AppAnnouncementBar v-if="!isAdminRoute" />
    <AppNavbar v-if="!isAdminLoginRoute" />
    <AppTicker v-if="!isAdminLoginRoute" />
    <a href="#main-content" class="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-brand-yellow focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-ink">
      {{ $t('nav.skipToContent') }}
    </a>
    <main id="main-content">
      <slot />
    </main>
    <AppFooter v-if="!isAdminLoginRoute" />
    <AppConsentBanner v-if="!isAdminRoute" />
  </div>
</template>
