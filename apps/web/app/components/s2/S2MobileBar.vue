<script setup lang="ts">
const localePath = useLocalePath()
const { t, locale } = useI18n()
const bar = ref<HTMLElement | null>(null)
let observer: ResizeObserver | null = null

// Publish the bar's real height (including the iOS safe-area padding) so the
// cookie banner and anything else pinned to the bottom can sit above it.
function publishHeight() {
  const height = bar.value?.offsetHeight ?? 0
  document.documentElement.style.setProperty('--mobile-bar-h', `${height}px`)
}

onMounted(() => {
  publishHeight()
  if (bar.value && typeof ResizeObserver !== 'undefined') {
    observer = new ResizeObserver(publishHeight)
    observer.observe(bar.value)
  }
  window.addEventListener('resize', publishHeight)
})

onBeforeUnmount(() => {
  observer?.disconnect()
  window.removeEventListener('resize', publishHeight)
  document.documentElement.style.removeProperty('--mobile-bar-h')
})
const copy = useCopy()
const contact = computed(() => copy.value?.contact ?? {})
const triggerBooking = inject<((slug?: string) => void) | null>('homeBookingTrigger', null)
function goBook() {
  if (triggerBooking) triggerBooking()
  else navigateTo(localePath('/booking'))
}
</script>

<template>
  <div ref="bar" class="mobile-bar">
    <a class="mb-wa" :href="contact.whatsapp" target="_blank" rel="noopener">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.2a8.8 8.8 0 0 0-7.5 13.4L3.2 20.8l4.3-1.3A8.8 8.8 0 1 0 12 3.2Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" /><path d="M9.1 8.3c.3-.6.6-.6.9-.6h.5c.2 0 .4 0 .6.5l.7 1.6c.1.2 0 .4-.1.6l-.4.5c-.1.1-.2.3 0 .6.3.5.7 1 1.2 1.4.5.4 1 .7 1.5.9.2.1.4 0 .5-.1l.6-.7c.2-.2.3-.2.5-.1l1.6.7c.2.1.3.2.3.4 0 .8-.3 1.6-.9 2-.5.4-1.2.6-1.9.5-1.2-.2-2.6-1-3.8-2.2-1.2-1.2-2-2.6-2.2-3.8-.1-.8.1-1.6.5-2.2Z" fill="currentColor" /></svg>
      <span>{{ locale === 'ar' ? 'واتساب' : 'WhatsApp' }}</span>
    </a>
    <a class="mb-book" href="#" @click.prevent="goBook">{{ t('s2.cta') }}</a>
  </div>
</template>
