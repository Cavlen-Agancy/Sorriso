<script setup lang="ts">
import { Menu, X, MessageCircle, Languages } from 'lucide-vue-next'

const triggerBooking = inject<(serviceSlug?: string) => void>('homeBookingTrigger', () => {})

// Arabic ⇄ English switch for the whole public site. The choice is stored in
// the same cookie the admin header uses, so it survives reloads and pages.
const { locale, setLocale } = useI18n()
const localeCookie = useCookie<string | null>('sorriso-locale', {
  maxAge: 60 * 60 * 24 * 365,
  sameSite: 'lax',
  path: '/',
})
const nextLocale = computed(() => (locale.value === 'ar' ? 'en' : 'ar'))
const nextLocaleLabel = computed(() => (nextLocale.value === 'en' ? 'English' : 'العربية'))

async function toggleLocale() {
  localeCookie.value = nextLocale.value
  await setLocale(nextLocale.value)
  drawerOpen.value = false
}

const drawerOpen = ref(false)
const scrolled = ref(false)

const navLinks = [
  { href: '/#services', key: 'home.nav.services' },
  { href: '/#team', key: 'home.nav.team' },
  { href: '/#why', key: 'home.nav.why' },
  { href: '/#first-visit', key: 'home.nav.firstVisit' },
  { href: '/#rating', key: 'home.nav.rating' },
]

const route = useRoute()
const router = useRouter()

const { data: contact } = await useFetch<{ contactWhatsapp?: string | null }>('/api/settings/contact', {
  key: 'home-header-contact',
  default: () => ({}),
  lazy: true,
  server: false,
})

const whatsappHref = computed(() => {
  const raw = String(contact.value?.contactWhatsapp || '').replace(/[^0-9]/g, '')
  if (!raw) return ''
  return `https://wa.me/${raw.startsWith('20') ? raw : `20${raw.replace(/^0/, '')}`}`
})

function onScroll() {
  scrolled.value = window.scrollY > 80
}

function scrollToTarget(href: string) {
  drawerOpen.value = false
  const id = href.replace(/^\/?#/, '')
  if (route.path !== '/') {
    router.push({ path: '/', hash: `#${id}` })
    return
  }
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

function handleBookClick() {
  drawerOpen.value = false
  triggerBooking()
}

watch(drawerOpen, (open) => {
  if (typeof document !== 'undefined') document.body.style.overflow = open ? 'hidden' : ''
})

onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  if (typeof document !== 'undefined') document.body.style.overflow = ''
})
</script>

<template>
  <header
    class="sticky top-0 z-50 border-b transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
    :class="scrolled
      ? 'is-scrolled border-line bg-paper shadow-[0_6px_18px_-14px_rgba(15,35,48,0.45)]'
      : 'border-transparent bg-paper'"
  >
    <div
      class="mx-auto flex w-full max-w-[1200px] items-center justify-between gap-4 px-5 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] sm:px-8"
      :class="scrolled ? 'h-[56px] sm:h-[60px]' : 'h-[64px] sm:h-[72px]'"
    >
      <NuxtLink
        to="/"
        class="flex shrink-0 items-center rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-blue"
        :aria-label="$t('home.brand.name')"
      >
        <img
          src="/brand/logo-black-transparent-small.png"
          :alt="$t('home.brand.name')"
          class="h-8 w-auto object-contain sm:h-10"
          width="150"
          height="40"
        >
      </NuxtLink>

      <nav class="hidden items-center gap-7 lg:flex" :aria-label="$t('home.brand.name')">
        <a
          v-for="item in navLinks"
          :key="item.href"
          :href="item.href"
          class="lp-nav-link relative text-[15px] font-semibold text-ink/80 transition-colors hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-blue"
          @click.prevent="scrollToTarget(item.href)"
        >
          {{ $t(item.key) }}
        </a>
      </nav>

      <div class="flex items-center gap-2.5">
        <button
          type="button"
          class="inline-flex h-11 items-center gap-1.5 rounded-full border border-line px-3.5 text-[13px] font-bold text-ink transition-colors hover:border-brand-blue hover:text-brand-blue focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
          :aria-label="`${$t('home.nav.switchLanguage')}: ${nextLocaleLabel}`"
          :lang="nextLocale"
          @click="toggleLocale"
        >
          <Languages class="h-4 w-4" aria-hidden="true" />
          <span>{{ nextLocaleLabel }}</span>
        </button>

        <a
          v-if="whatsappHref"
          :href="whatsappHref"
          target="_blank"
          rel="noopener"
          class="hidden h-11 w-11 items-center justify-center rounded-full border border-line text-ink transition-colors hover:border-brand-blue hover:text-brand-blue sm:inline-flex"
          :aria-label="$t('home.nav.whatsapp')"
        >
          <MessageCircle class="h-5 w-5" aria-hidden="true" />
        </a>

        <button
          type="button"
          class="inline-flex h-11 items-center justify-center rounded-full bg-sorriso-yellow px-6 text-sm font-extrabold text-ink shadow-[0_10px_24px_-14px_rgba(15,35,48,0.55)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-brand-yellow hover:shadow-[0_16px_28px_-16px_rgba(15,35,48,0.6)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
          @click="handleBookClick"
        >
          {{ $t('home.nav.bookNow') }}
        </button>

        <button
          type="button"
          class="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line text-ink transition-colors hover:border-brand-blue hover:text-brand-blue lg:hidden"
          :aria-expanded="drawerOpen"
          :aria-label="drawerOpen ? $t('home.nav.closeMenu') : $t('home.nav.openMenu')"
          @click="drawerOpen = !drawerOpen"
        >
          <X v-if="drawerOpen" class="h-5 w-5" aria-hidden="true" />
          <Menu v-else class="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
    </div>

    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0 -translate-y-2"
      enter-to-class="opacity-100 translate-y-0"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100 translate-y-0"
      leave-to-class="opacity-0 -translate-y-2"
    >
      <div v-if="drawerOpen" class="border-t border-line bg-paper px-5 pb-6 pt-3 lg:hidden">
        <nav class="flex flex-col" :aria-label="$t('home.brand.name')">
          <a
            v-for="item in navLinks"
            :key="item.href"
            :href="item.href"
            class="rounded-xl px-3 py-3 text-base font-semibold text-ink transition-colors hover:bg-sand"
            @click.prevent="scrollToTarget(item.href)"
          >
            {{ $t(item.key) }}
          </a>
          <a
            v-if="whatsappHref"
            :href="whatsappHref"
            target="_blank"
            rel="noopener"
            class="rounded-xl px-3 py-3 text-base font-semibold text-brand-blue"
          >
            {{ $t('home.nav.whatsapp') }}
          </a>
          <button
            type="button"
            class="mt-1 flex items-center gap-2 rounded-xl px-3 py-3 text-base font-semibold text-ink transition-colors hover:bg-sand"
            :aria-label="`${$t('home.nav.switchLanguage')}: ${nextLocaleLabel}`"
            :lang="nextLocale"
            @click="toggleLocale"
          >
            <Languages class="h-4 w-4" aria-hidden="true" />
            <span>{{ nextLocaleLabel }}</span>
          </button>
        </nav>
      </div>
    </Transition>
  </header>
</template>
