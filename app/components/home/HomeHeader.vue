<script setup lang="ts">
import { Menu, X } from 'lucide-vue-next'

const props = withDefaults(defineProps<{
  overLight?: boolean
}>(), {
  overLight: false,
})

const triggerBooking = inject<(serviceSlug?: string) => void>('homeBookingTrigger', () => {})

const drawerOpen = ref(false)
const scrolled = ref(false)

const navLinks = [
  { href: '#care', key: 'home.nav.care' },
  { href: '#experience', key: 'home.nav.experience' },
  { href: '#first-visit', key: 'home.nav.firstVisit' },
  { href: '#rating', key: 'home.nav.rating' },
]

function onScroll() {
  scrolled.value = window.scrollY > 40
}

function scrollToTarget(href: string) {
  drawerOpen.value = false
  const el = document.querySelector(href)
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}

function handleBookClick() {
  drawerOpen.value = false
  triggerBooking()
}

onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
})
</script>

<template>
  <header
    class="pointer-events-none fixed inset-x-0 top-0 z-50 transition-all duration-300"
    :class="[
      scrolled ? 'px-4 pt-3 sm:px-6 sm:pt-4' : 'px-4 pt-4 sm:px-8 sm:pt-5',
      scrolled
        ? props.overLight
          ? 'bg-gradient-to-b from-sorriso-ivory/95 via-sorriso-ivory/70 to-transparent pb-1'
          : 'bg-gradient-to-b from-sorriso-navy/95 via-sorriso-navy/70 to-transparent pb-1'
        : '',
    ]"
  >
    <div
      class="pointer-events-auto mx-auto flex max-w-6xl items-center justify-between gap-4 transition-all duration-300"
      :class="scrolled
        ? props.overLight
          ? 'rounded-full bg-sorriso-ivory/95 px-5 py-2.5 text-sorriso-ink shadow-[0_12px_30px_-12px_rgba(11,31,43,0.2)] backdrop-blur-xl sm:px-7'
          : 'rounded-full bg-sorriso-navy/92 px-5 py-2.5 text-sorriso-ivory shadow-[0_12px_30px_-12px_rgba(11,31,43,0.5)] backdrop-blur-xl sm:px-7'
        : 'rounded-full bg-transparent px-2 py-1.5 text-sorriso-ivory sm:px-3'"
    >
      <a
        href="#hero"
        class="flex shrink-0 items-center rounded-full py-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sorriso-yellow"
        :aria-label="$t('home.brand.name')"
        @click.prevent="scrollToTarget('#hero')"
      >
        <img
          :src="scrolled && props.overLight ? '/brand/logo-black-transparent-small.png' : '/brand/logo-white-transparent-small.png'"
          :alt="$t('home.brand.name')"
          class="h-8 w-auto object-contain sm:h-9"
        >
      </a>

      <nav class="hidden items-center gap-1 lg:flex" aria-label="التنقل الرئيسي">
        <a
          v-for="item in navLinks"
          :key="item.href"
          :href="item.href"
          class="rounded-full px-4 py-2 text-sm font-semibold transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sorriso-yellow"
          :class="scrolled && props.overLight
            ? 'text-sorriso-ink hover:bg-sorriso-navy/5 hover:text-sorriso-blue'
            : 'text-sorriso-ivory/90 hover:bg-white/10 hover:text-white'"
          @click.prevent="scrollToTarget(item.href)"
        >
          {{ $t(item.key) }}
        </a>
      </nav>

      <div class="flex items-center gap-2">
        <button
          type="button"
          class="inline-flex items-center justify-center rounded-full bg-sorriso-yellow px-5 py-2.5 text-xs font-extrabold text-sorriso-navy shadow-[0_10px_24px_-12px_rgba(11,31,43,0.5)] transition-transform duration-150 hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:text-sm"
          @click="handleBookClick"
        >
          {{ $t('home.nav.bookNow') }}
        </button>

        <button
          type="button"
          class="inline-flex h-10 w-10 items-center justify-center rounded-full transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sorriso-yellow lg:hidden"
          :class="scrolled && props.overLight
            ? 'bg-sorriso-navy/10 text-sorriso-ink hover:bg-sorriso-navy/15'
            : 'bg-white/10 text-white hover:bg-white/20'"
          :aria-expanded="drawerOpen"
          :aria-label="drawerOpen ? $t('home.nav.closeMenu') : $t('home.nav.openMenu')"
          @click="drawerOpen = !drawerOpen"
        >
          <X v-if="drawerOpen" class="h-5 w-5" />
          <Menu v-else class="h-5 w-5" />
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
      <div
        v-if="drawerOpen"
        class="pointer-events-auto mx-auto mt-2 max-w-6xl rounded-3xl bg-sorriso-navy p-5 text-sorriso-ivory shadow-[0_12px_30px_-12px_rgba(11,31,43,0.5)] lg:hidden"
      >
        <div class="flex flex-col gap-1">
          <a
            v-for="item in navLinks"
            :key="item.href"
            :href="item.href"
            class="rounded-2xl px-4 py-3 text-base font-bold text-sorriso-ivory transition-colors hover:bg-white/10 hover:text-sorriso-yellow focus-visible:outline focus-visible:outline-2 focus-visible:outline-sorriso-yellow"
            @click.prevent="scrollToTarget(item.href)"
          >
            {{ $t(item.key) }}
          </a>
        </div>

        <div class="mt-4 border-t border-white/10 pt-4">
          <button
            type="button"
            class="w-full rounded-full bg-sorriso-yellow py-3 text-sm font-black text-sorriso-navy focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
            @click="handleBookClick"
          >
            {{ $t('home.hero.ctaPrimary') }}
          </button>
        </div>
      </div>
    </Transition>
  </header>
</template>
