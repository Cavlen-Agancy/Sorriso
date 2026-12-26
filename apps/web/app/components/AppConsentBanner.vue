<script setup lang="ts">
const { t, locale } = useI18n()
const localePath = useLocalePath()
const { state, acceptAll, rejectAll, save } = useConsent()
const showDetails = ref(false)
const analytics = ref(state.value.analytics)
const marketing = ref(state.value.marketing)

const visible = computed(() => !state.value.decided)

// Publish the banner's height so the page can reserve room for it: otherwise the
// banner sits over the last screenful of content and can hide a submit button.
const el = ref<HTMLElement | null>(null)
let observer: ResizeObserver | null = null
function publishHeight() {
  const height = visible.value ? el.value?.offsetHeight ?? 0 : 0
  document.documentElement.style.setProperty('--consent-h', `${height}px`)
}
onMounted(() => {
  publishHeight()
  if (el.value && typeof ResizeObserver !== 'undefined') {
    observer = new ResizeObserver(publishHeight)
    observer.observe(el.value)
  }
  window.addEventListener('resize', publishHeight)
})
watch(visible, () => nextTick(publishHeight))
onBeforeUnmount(() => {
  observer?.disconnect()
  window.removeEventListener('resize', publishHeight)
  document.documentElement.style.removeProperty('--consent-h')
})

function confirmChoices() {
  void save({ analytics: analytics.value, marketing: marketing.value })
}
</script>

<template>
  <div
    v-if="visible"
    ref="el"
    class="consent-banner fixed inset-x-0 z-[90] max-h-[85dvh] overflow-y-auto border-t border-line bg-paper/98 px-4 py-4 shadow-[0_-12px_30px_-20px_rgba(15,35,48,0.5)] backdrop-blur sm:px-6"
    style="bottom: var(--mobile-bar-h, 0px)"
    role="dialog"
    aria-live="polite"
  >
    <div class="mx-auto flex max-w-[1100px] flex-col gap-3">
      <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p class="max-w-[640px] text-sm leading-relaxed" style="color: var(--caption)">
          {{ t('cookieConsent.body') }}
          <NuxtLink :to="localePath('/privacy')" class="font-semibold underline">{{ locale === 'ar' ? 'سياسة الخصوصية' : 'Privacy Policy' }}</NuxtLink>
        </p>
        <div class="flex flex-wrap items-center gap-2">
          <button class="btn btn-outline !px-4 !py-2.5 text-sm" type="button" @click="showDetails = !showDetails">
            {{ showDetails ? t('cookieConsent.hide') : t('cookieConsent.choose') }}
          </button>
          <button class="btn btn-outline !px-4 !py-2.5 text-sm" type="button" @click="rejectAll">
            {{ t('cookieConsent.reject') }}
          </button>
          <button class="btn btn-primary !px-4 !py-2.5 text-sm" type="button" @click="acceptAll">
            {{ t('cookieConsent.accept') }}
          </button>
        </div>
      </div>

      <div v-if="showDetails" class="rounded border border-line bg-white p-4 text-sm">
        <label class="mb-2 flex items-center gap-2 font-semibold">
          <input type="checkbox" checked disabled> {{ t('cookieConsent.essential') }}
        </label>
        <label class="mb-2 flex items-center gap-2">
          <input v-model="analytics" type="checkbox"> {{ t('cookieConsent.analytics') }}
        </label>
        <label class="mb-3 flex items-center gap-2">
          <input v-model="marketing" type="checkbox"> {{ t('cookieConsent.advertising') }}
        </label>
        <button class="btn btn-primary !px-4 !py-2 text-sm" type="button" @click="confirmChoices">
          {{ t('cookieConsent.save') }}
        </button>
      </div>
    </div>
  </div>
</template>
