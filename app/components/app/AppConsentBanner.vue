<script setup lang="ts">
import { ShieldCheck, Sliders, X } from 'lucide-vue-next'

const { t } = useI18n()
const localePath = useLocalePath()
const route = useRoute()

const isAdminRoute = computed(() =>
  route.path.replace(/^\/(en|de)(?=\/|$)/, '').startsWith('/admin'),
)

const {
  isDecided,
  bannerOpen,
  settingsModalOpen,
  acceptAll,
  rejectAll,
  setConsent,
  closeSettings,
} = useCookieConsent()

// No pre-ticked boxes for marketing
const marketingChoice = ref(false)
const settingsDialogRef = ref<HTMLElement | null>(null)

// P2-12: keyboard focus stays inside the settings dialog and returns to the
// trigger when it closes. The first-layer banner is non-modal, so no trap.
useFocusTrap(settingsDialogRef, settingsModalOpen, { onEscape: closeSettings })

const isVisible = computed(() => {
  if (isAdminRoute.value) return false
  return !isDecided.value || bannerOpen.value || settingsModalOpen.value
})

function handleAcceptAll() {
  acceptAll()
}

function handleRejectAll() {
  rejectAll()
}

function handleSaveSettings() {
  setConsent(marketingChoice.value)
}

function handleKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && isVisible.value) {
    if (settingsModalOpen.value) {
      closeSettings()
    }
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('keydown', handleKeydown)
  }
})
</script>

<template>
  <div v-if="isVisible">
    <!-- Backdrop overlay for modal / settings -->
    <div
      v-if="settingsModalOpen"
      class="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm transition-opacity"
      aria-hidden="true"
      @click="closeSettings"
    />

    <!-- Granular Settings Modal -->
    <div
      v-if="settingsModalOpen"
      ref="settingsDialogRef"
      role="dialog"
      aria-modal="true"
      aria-labelledby="consent-settings-title"
      class="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        class="w-full max-w-lg rounded-2xl border border-line bg-paper p-6 text-ink shadow-xl transition dark:border-white/10 dark:bg-bg dark:text-white sm:p-8"
      >
        <div class="mb-4 flex items-center justify-between border-b border-line pb-3 dark:border-white/10">
          <h2 id="consent-settings-title" class="font-display text-xl font-medium tracking-tight text-ink dark:text-white">
            {{ t('consent.title') }}
          </h2>
          <button
            type="button"
            class="flex h-11 w-11 items-center justify-center rounded-full text-ink-muted hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary dark:hover:text-white"
            :aria-label="t('common.close')"
            @click="closeSettings"
          >
            <X class="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <p class="mb-5 text-xs leading-relaxed text-ink-muted dark:text-blue-100/70">
          {{ t('consent.description') }}
        </p>

        <!-- Category list -->
        <div class="mb-6 space-y-4">
          <!-- Necessary Category (Always on) -->
          <div class="rounded-xl border border-line bg-surface p-4 dark:border-white/10 dark:bg-blue-900/40">
            <div class="mb-1 flex items-center justify-between gap-3">
              <div class="flex items-center gap-2">
                <ShieldCheck class="h-4 w-4 text-primary dark:text-accent" aria-hidden="true" />
                <span class="font-display text-base font-medium text-ink dark:text-white">{{ t('consent.necessaryTitle') }}</span>
              </div>
              <span class="rounded-full border border-line px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-ink-muted dark:border-white/10 dark:text-blue-100">
                {{ t('consent.alwaysActive') }}
              </span>
            </div>
            <p class="text-[11px] leading-relaxed text-ink-muted dark:text-blue-100/70">
              {{ t('consent.necessaryDesc') }}
            </p>
          </div>

          <!-- Marketing Category (No pre-ticked box) -->
          <div class="rounded-xl border border-line bg-surface p-4 dark:border-white/10 dark:bg-blue-900/40">
            <div class="mb-1 flex items-center justify-between gap-3">
              <label for="consent-marketing-check" class="flex cursor-pointer items-center gap-2">
                <input
                  id="consent-marketing-check"
                  v-model="marketingChoice"
                  type="checkbox"
                  class="h-4 w-4 cursor-pointer rounded accent-primary"
                />
                <span class="font-display text-base font-medium text-ink dark:text-white">{{ t('consent.marketingTitle') }}</span>
              </label>
            </div>
            <p class="ps-6 text-[11px] leading-relaxed text-ink-muted dark:text-blue-100/70">
              {{ t('consent.marketingDesc') }}
            </p>
          </div>
        </div>

        <!-- Settings actions -->
        <div class="flex flex-wrap items-center justify-end gap-3 border-t border-line pt-4 dark:border-white/10">
          <Button
            variant="outline"
            size="sm"
            @click="handleRejectAll"
          >
            {{ t('consent.rejectAll') }}
          </Button>
          <Button
            variant="solid"
            size="sm"
            @click="handleSaveSettings"
          >
            {{ t('consent.saveSelection') }}
          </Button>
        </div>
      </div>
    </div>

    <!-- First Layer Banner (Bottom Docked) -->
    <div
      v-else-if="!isDecided || bannerOpen"
      role="dialog"
      aria-modal="false"
      aria-labelledby="consent-banner-title"
      aria-describedby="consent-banner-desc"
      class="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] text-ink shadow-lg backdrop-blur-md transition dark:border-white/10 dark:bg-bg/95 dark:text-white sm:p-6"
    >
      <div class="mx-auto flex max-w-7xl flex-col gap-3 sm:gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div class="max-w-3xl space-y-1.5">
          <div class="flex items-start justify-between gap-3">
            <h2 id="consent-banner-title" class="font-display text-lg font-medium tracking-tight text-ink dark:text-white sm:text-xl">
              {{ t('consent.title') }}
            </h2>
            <button
              type="button"
              class="-me-1 -mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-ink-muted transition hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary dark:hover:text-white"
              :aria-label="t('common.close')"
              @click="handleRejectAll"
            >
              <X class="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <p id="consent-banner-desc" class="max-h-9 overflow-hidden text-xs leading-relaxed text-ink-muted dark:text-blue-100/80 sm:max-h-none sm:text-sm">
            {{ t('consent.description') }}
          </p>
        </div>

        <!-- Equal prominence buttons on first layer -->
        <div class="flex flex-wrap items-center gap-3 shrink-0">
          <Button
            variant="solid"
            size="sm"
            @click="handleAcceptAll"
          >
            {{ t('consent.acceptAll') }}
          </Button>

          <Button
            variant="outline"
            size="sm"
            @click="handleRejectAll"
          >
            {{ t('consent.rejectAll') }}
          </Button>

          <Button
            variant="ghost"
            size="sm"
            @click="settingsModalOpen = true"
          >
            <Sliders class="h-3.5 w-3.5" aria-hidden="true" />
            <span>{{ t('consent.settings') }}</span>
          </Button>
        </div>
      </div>
    </div>
  </div>
</template>
