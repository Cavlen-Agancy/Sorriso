<script setup lang="ts">
import {
  Calendar,
  Menu,
  Moon,
  Sun,
  X,
} from 'lucide-vue-next'

const { t } = useI18n()
const localePath = useLocalePath()
const route = useRoute()
const colorMode = useColorMode()

const mobileOpen = ref(false)
const drawerRef = ref<HTMLElement | null>(null)

const isDark = computed(() => colorMode.value === 'dark')
function toggleTheme() {
  colorMode.preference = isDark.value ? 'light' : 'dark'
}

function isActive(path: string, exact = false): boolean {
  const current = route.path.replace(/^\/(en|de)(?=\/|$)/, '') || '/'
  const target = path.replace(/^\/(en|de)(?=\/|$)/, '') || '/'
  if (exact) return current === target
  return current === target || current.startsWith(target + '/')
}

function handleKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && mobileOpen.value) {
    mobileOpen.value = false
  }
}

watch(() => route.fullPath, () => {
  mobileOpen.value = false
})

watch(mobileOpen, (open) => {
  if (typeof document !== 'undefined') {
    document.body.style.overflow = open ? 'hidden' : ''
  }
})
useFocusTrap(drawerRef, mobileOpen, { onEscape: () => { mobileOpen.value = false } })

const isScrolled = ref(false)
function onScroll() {
  if (typeof window !== 'undefined') {
    isScrolled.value = window.scrollY > 32
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
  window.addEventListener('scroll', onScroll, { passive: true })
  onScroll()
})

onUnmounted(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('keydown', handleKeydown)
    window.removeEventListener('scroll', onScroll)
    document.body.style.overflow = ''
  }
})

const { isDecided, bannerOpen } = useCookieConsent()
const isBookingRoute = computed(() => {
  const p = route.path.replace(/^\/(en|de)(?=\/|$)/, '')
  return p.startsWith('/booking')
})
const isAdminRoute = computed(() => {
  const p = route.path.replace(/^\/(en|de)(?=\/|$)/, '')
  return p.startsWith('/admin')
})

const showMobileBottomBar = computed(() => {
  if (isAdminRoute.value || isBookingRoute.value) return false
  const consentOpen = !isDecided.value || bannerOpen.value
  return !consentOpen
})
</script>

<template>
  <header
    class="sticky top-0 z-40 w-full transition-colors duration-200"
    :class="[
      isScrolled
        ? 'border-b border-line bg-paper/95 backdrop-blur-md shadow-xs dark:border-white/10 dark:bg-bg/95'
        : 'border-b border-line/50 bg-paper/90 backdrop-blur-sm dark:border-white/10 dark:bg-bg/90'
    ]"
  >
    <div
      class="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 transition-all duration-200 sm:px-6 lg:px-8"
      :class="isScrolled ? 'h-16' : 'h-16 sm:h-[74px]'"
    >
      <!-- Left: Sorriso Brand Logo -->
      <NuxtLink :to="localePath('/')" class="flex shrink-0 items-center rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue">
        <img
          src="/brand/logo-black-transparent-small.png"
          width="162"
          height="44"
          alt="Sorriso Dental Clinics"
          class="h-9 w-auto object-contain dark:hidden sm:h-10"
        />
        <img
          src="/brand/logo-white-transparent-small.png"
          width="162"
          height="44"
          alt="Sorriso Dental Clinics"
          class="hidden h-9 w-auto object-contain dark:block sm:h-10"
        />
      </NuxtLink>

      <!-- Center: Restrained 3-item Nav -->
      <nav class="hidden items-center gap-8 md:flex" aria-label="Main navigation">
        <NuxtLink
          :to="localePath('/')"
          class="group flex min-h-11 flex-col items-center justify-center whitespace-nowrap py-2 text-xs font-semibold uppercase tracking-[0.14em] transition-colors duration-150 lg:text-[13px]"
          :class="isActive('/', true)
            ? 'text-brand-blue dark:text-accent'
            : 'text-ink-muted hover:text-ink dark:text-blue-100 dark:hover:text-white'"
        >
          <span>{{ t('nav.home') }}</span>
          <svg
            class="mt-0.5 h-1.5 w-6 transition-all duration-150"
            :class="isActive('/', true) ? 'opacity-100 text-brand-blue dark:text-accent' : 'opacity-0 -translate-y-0.5 group-hover:opacity-100 group-hover:translate-y-0 text-brand-yellow'"
            viewBox="0 0 24 6"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            aria-hidden="true"
          >
            <path d="M2,2 Q12,6 22,2" />
          </svg>
        </NuxtLink>

        <NuxtLink
          :to="localePath('/services')"
          class="group flex min-h-11 flex-col items-center justify-center whitespace-nowrap py-2 text-xs font-semibold uppercase tracking-[0.14em] transition-colors duration-150 lg:text-[13px]"
          :class="isActive('/services')
            ? 'text-brand-blue dark:text-accent'
            : 'text-ink-muted hover:text-ink dark:text-blue-100 dark:hover:text-white'"
        >
          <span>{{ t('nav.services') }}</span>
          <svg
            class="mt-0.5 h-1.5 w-6 transition-all duration-150"
            :class="isActive('/services') ? 'opacity-100 text-brand-blue dark:text-accent' : 'opacity-0 -translate-y-0.5 group-hover:opacity-100 group-hover:translate-y-0 text-brand-yellow'"
            viewBox="0 0 24 6"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            aria-hidden="true"
          >
            <path d="M2,2 Q12,6 22,2" />
          </svg>
        </NuxtLink>

        <NuxtLink
          :to="`${localePath('/')}#first-visit`"
          class="group flex min-h-11 flex-col items-center justify-center whitespace-nowrap py-2 text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted transition-colors duration-150 hover:text-ink dark:text-blue-100 dark:hover:text-white lg:text-[13px]"
        >
          <span>{{ t('home.nav.firstVisit') }}</span>
          <svg
            class="mt-0.5 h-1.5 w-6 text-brand-yellow opacity-0 -translate-y-0.5 transition-all duration-150 group-hover:translate-y-0 group-hover:opacity-100"
            viewBox="0 0 24 6"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            aria-hidden="true"
          >
            <path d="M2,2 Q12,6 22,2" />
          </svg>
        </NuxtLink>
      </nav>

      <!-- Right: Theme Toggle (44px) + Single Clear CTA -->
      <div class="hidden shrink-0 items-center gap-2.5 md:flex">
        <button
          type="button"
          :aria-label="t('common.toggleTheme')"
          :title="t('common.toggleTheme')"
          class="flex h-11 w-11 items-center justify-center rounded-full border border-line text-ink transition-colors duration-150 hover:bg-sand/70 dark:border-white/15 dark:text-white dark:hover:bg-white/10"
          @click="toggleTheme"
        >
          <ClientOnly>
            <Moon v-if="!isDark" class="h-4 w-4" aria-hidden="true" />
            <Sun v-else class="h-4 w-4 text-brand-yellow" aria-hidden="true" />
            <template #fallback>
              <Moon class="h-4 w-4" aria-hidden="true" />
            </template>
          </ClientOnly>
        </button>

        <Button
          variant="cta"
          size="sm"
          :to="localePath('/services')"
          class="whitespace-nowrap px-5 shadow-xs"
        >
          <Calendar class="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{{ t('nav.bookAppointment') }}</span>
        </Button>
      </div>

      <!-- Mobile Actions (44px+ hit areas) -->
      <div class="flex items-center gap-2 md:hidden">
        <button
          type="button"
          :aria-label="t('common.toggleTheme')"
          class="flex h-11 w-11 items-center justify-center rounded-full border border-line text-ink transition-colors duration-150 hover:bg-sand/70 dark:border-white/15 dark:text-white dark:hover:bg-white/10"
          @click="toggleTheme"
        >
          <ClientOnly>
            <Moon v-if="!isDark" class="h-4 w-4" aria-hidden="true" />
            <Sun v-else class="h-4 w-4 text-brand-yellow" aria-hidden="true" />
            <template #fallback>
              <Moon class="h-4 w-4" aria-hidden="true" />
            </template>
          </ClientOnly>
        </button>

        <button
          type="button"
          class="flex h-11 w-11 items-center justify-center rounded-full border border-line text-ink transition-colors duration-150 hover:bg-sand/70 dark:border-white/15 dark:text-white dark:hover:bg-white/10"
          :aria-label="mobileOpen ? t('nav.closeMenu') : t('nav.openMenu')"
          :aria-expanded="mobileOpen"
          @click="mobileOpen = !mobileOpen"
        >
          <Menu v-if="!mobileOpen" class="h-5 w-5" aria-hidden="true" />
          <X v-else class="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
    </div>

    <!-- Mobile Drawer -->
    <Teleport to="body">
      <Transition
        enter-active-class="transition duration-200 ease-out"
        enter-from-class="opacity-0 translate-x-full"
        enter-to-class="opacity-100 translate-x-0"
        leave-active-class="transition duration-150 ease-in"
        leave-from-class="opacity-100 translate-x-0"
        leave-to-class="opacity-0 translate-x-full"
      >
        <div
          v-if="mobileOpen"
          ref="drawerRef"
          class="fixed inset-0 z-50 flex flex-col bg-paper text-ink dark:bg-bg dark:text-white"
          role="dialog"
          aria-modal="true"
          :aria-label="t('nav.mobileNav') || 'Navigation menu'"
          @keydown.escape="mobileOpen = false"
        >
          <div class="flex h-16 items-center justify-between border-b border-line px-5 dark:border-white/10">
            <img
              src="/brand/logo-black-transparent-small.png"
              width="162"
              height="44"
              alt="Sorriso Dental Clinics"
              class="h-10 w-auto object-contain dark:hidden"
            />
            <img
              src="/brand/logo-white-transparent-small.png"
              width="162"
              height="44"
              alt="Sorriso Dental Clinics"
              class="hidden h-10 w-auto object-contain dark:block"
            />
            <button
              type="button"
              class="flex h-11 w-11 items-center justify-center rounded-full border border-line text-ink dark:border-white/15 dark:text-white"
              :aria-label="t('nav.closeMenu')"
              @click="mobileOpen = false"
            >
              <X class="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <div class="flex-1 space-y-1 overflow-y-auto px-6 py-8">
            <NuxtLink
              :to="localePath('/')"
              class="flex min-h-14 items-center border-b border-line/60 font-heading text-2xl font-medium dark:border-white/10"
              :class="isActive('/', true) ? 'text-brand-blue dark:text-accent' : ''"
              @click="mobileOpen = false"
            >
              {{ t('nav.home') }}
            </NuxtLink>

            <NuxtLink
              :to="localePath('/services')"
              class="flex min-h-14 items-center border-b border-line/60 font-heading text-2xl font-medium dark:border-white/10"
              :class="isActive('/services') ? 'text-brand-blue dark:text-accent' : ''"
              @click="mobileOpen = false"
            >
              {{ t('nav.services') }}
            </NuxtLink>

            <NuxtLink
              :to="`${localePath('/')}#first-visit`"
              class="flex min-h-14 items-center border-b border-line/60 font-heading text-2xl font-medium dark:border-white/10"
              @click="mobileOpen = false"
            >
              {{ t('home.nav.firstVisit') }}
            </NuxtLink>
          </div>

          <div class="space-y-4 border-t border-line p-6 dark:border-white/10">
            <Button
              variant="cta"
              size="lg"
              :to="localePath('/services')"
              class="w-full"
              @click="mobileOpen = false"
            >
              <Calendar class="h-4 w-4" aria-hidden="true" />
              <span>{{ t('nav.bookAppointment') }}</span>
            </Button>

            <div class="flex items-center justify-between pt-1">
              <button
                type="button"
                class="flex h-11 items-center gap-2 text-xs font-semibold uppercase tracking-wider text-ink-muted dark:text-blue-100"
                @click="toggleTheme"
              >
                <Moon v-if="!isDark" class="h-4 w-4" aria-hidden="true" />
                <Sun v-else class="h-4 w-4 text-brand-yellow" aria-hidden="true" />
                <span>{{ isDark ? t('common.dark') : t('common.light') }}</span>
              </button>
              <span class="text-xs text-ink-muted dark:text-blue-100/70">Sheikh Zayed, Giza</span>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- Mobile Fixed Bottom Bar -->
    <Teleport to="body">
      <div
        v-if="showMobileBottomBar"
        class="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-paper/95 p-3 shadow-lg backdrop-blur-md dark:border-white/10 dark:bg-bg/95 md:hidden"
        style="padding-bottom: max(0.75rem, env(safe-area-inset-bottom))"
      >
        <Button
          variant="cta"
          size="md"
          :to="localePath('/services')"
          class="h-12 w-full text-xs font-bold uppercase tracking-widest"
        >
          <Calendar class="h-4 w-4" aria-hidden="true" />
          <span>{{ t('nav.bookAppointment') }}</span>
        </Button>
      </div>
    </Teleport>
  </header>
</template>
