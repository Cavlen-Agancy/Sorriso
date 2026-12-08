<script setup lang="ts">
import { CalendarCheck } from 'lucide-vue-next'

definePageMeta({
  layout: 'home',
})

const { t, setLocale } = useI18n()
await setLocale('ar')

useSeoMeta({
  title: () => t('home.meta.title'),
  description: () => t('home.meta.description'),
})

const pageRoot = ref<HTMLElement | null>(null)

const bookingSheetOpen = inject<Ref<boolean>>('homeBookingSheetOpen', ref(false))
const triggerBooking = inject<(serviceSlug?: string) => void>('homeBookingTrigger', () => {})

const dialogEl = ref<HTMLElement | null>(null)
let lastFocusedBeforeModal: HTMLElement | null = null

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  return Array.from(
    container.querySelectorAll<HTMLElement>(
      'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    ),
  )
}

function handleDialogKeydown(e: KeyboardEvent) {
  if (!bookingSheetOpen.value) return
  if (e.key === 'Escape') {
    e.preventDefault()
    bookingSheetOpen.value = false
    return
  }
  if (e.key === 'Tab' && dialogEl.value) {
    const focusables = getFocusableElements(dialogEl.value)
    if (!focusables.length) return
    const first = focusables[0]!
    const last = focusables[focusables.length - 1]!
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault()
      last.focus()
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault()
      first.focus()
    }
  }
}

watch(bookingSheetOpen, async (open) => {
  if (!import.meta.client) return
  if (open) {
    lastFocusedBeforeModal = document.activeElement as HTMLElement | null
    await nextTick()
    const focusables = dialogEl.value ? getFocusableElements(dialogEl.value) : []
    focusables[0]?.focus()
    window.addEventListener('keydown', handleDialogKeydown)
  } else {
    window.removeEventListener('keydown', handleDialogKeydown)
    lastFocusedBeforeModal?.focus?.()
    lastFocusedBeforeModal = null
  }
})

const showMobileBar = ref(false)
function onPageScroll() {
  if (typeof window === 'undefined') return
  const max = document.documentElement.scrollHeight - window.innerHeight
  showMobileBar.value = max > 0 && window.scrollY / max >= 0.6
}
onMounted(() => {
  onPageScroll()
  window.addEventListener('scroll', onPageScroll, { passive: true })
})

onBeforeUnmount(() => {
  if (import.meta.client) window.removeEventListener('scroll', onPageScroll)
  if (import.meta.client) {
    window.removeEventListener('keydown', handleDialogKeydown)
    document.body.style.overflow = ''
  }
  setLocale('ar')
})
</script>

<template>
  <div ref="pageRoot" class="relative overflow-x-clip bg-paper pb-16 lg:pb-0">
    <HomeHero />
    <HomeCareRows />
    <HomeServicesGrid />
    <HomeWhySection />
    <HomeTeamSection />
    <HomeStepsSection />
    <HomeRatingSection />
    <HomeFinalCta />

    <!-- MOBILE STICKY BOOKING BAR (< lg) -->
    <Transition
      enter-active-class="transition duration-300 ease-out"
      enter-from-class="translate-y-full opacity-0"
      enter-to-class="translate-y-0 opacity-100"
      leave-active-class="transition duration-200 ease-in"
      leave-from-class="translate-y-0 opacity-100"
      leave-to-class="translate-y-full opacity-0"
    >
    <div v-if="showMobileBar" class="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper/95 px-4 py-2 backdrop-blur-xl lg:hidden">
      <button
        type="button"
        class="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-sorriso-yellow text-sm font-black text-ink shadow-[0_12px_30px_-14px_rgba(15,35,48,0.5)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
        @click="triggerBooking()"
      >
        <CalendarCheck class="h-4 w-4" aria-hidden="true" />
        <span>{{ $t('home.nav.bookNow') }}</span>
      </button>
    </div>
    </Transition>

    <!-- ACCESSIBLE BOOKING MODAL / BOTTOM SHEET (All CTAs open this) -->
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="bookingSheetOpen"
        class="fixed inset-0 z-50 flex items-stretch justify-center bg-ink/45 backdrop-blur-[3px] sm:items-center sm:p-6"
        @click.self="bookingSheetOpen = false"
      >
        <div
          ref="dialogEl"
          role="dialog"
          aria-modal="true"
          aria-labelledby="home-booking-dialog-title"
          class="flex h-[100dvh] w-full flex-col overflow-hidden bg-paper sm:h-auto sm:max-h-[92dvh] sm:max-w-[560px] sm:rounded-[28px] sm:shadow-[0_40px_90px_-45px_rgba(15,35,48,0.65)]"
        >
          <HomeBookingPanel in-sheet />
        </div>
      </div>
    </Transition>
  </div>
</template>
