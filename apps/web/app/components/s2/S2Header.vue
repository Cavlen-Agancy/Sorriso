<script setup lang="ts">
import { computed, inject, ref, onMounted, onBeforeUnmount } from 'vue'

const { t, locale, setLocale } = useI18n()
const localePath = useLocalePath()
const route = useRoute()
const localeCookie = useCookie<string | null>('sorriso-locale', { maxAge: 60 * 60 * 24 * 365, sameSite: 'lax', path: '/' })

// The home layout provides a booking sheet; other layouts fall back to the page.
const triggerBooking = inject<((slug?: string) => void) | null>('homeBookingTrigger', null)
const bookingHref = computed(() => localePath('/booking'))

const nav = computed(() => [
  { to: localePath('/'), path: '/', label: t('s2.navHome') },
  { to: localePath('/about'), path: '/about', label: t('s2.navAbout') },
  { to: localePath('/services'), path: '/services', label: t('s2.navServices') },
  { to: localePath('/gallery'), path: '/gallery', label: t('s2.navGallery') },
  { to: localePath('/contact'), path: '/contact', label: t('s2.navContact') },
])

const open = ref(false)
const otherLabel = computed(() => (locale.value === 'ar' ? 'EN' : 'ع'))
const nextLocale = computed(() => (locale.value === 'ar' ? 'en' : 'ar'))

async function toggleLocale() {
  localeCookie.value = nextLocale.value
  await setLocale(nextLocale.value)
  open.value = false
}

function goBook() {
  open.value = false
  if (triggerBooking) triggerBooking()
  else navigateTo(bookingHref.value)
}

function onKey(e: KeyboardEvent) { if (e.key === 'Escape') open.value = false }
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <header class="site-header">
    <div class="shell header-inner">
      <NuxtLink class="brand" :to="localePath('/')" :aria-label="t('s2.brandName')">
        <img class="logo__img" src="/brand/logo.png" :alt="t('s2.brandName')" width="354" height="96" decoding="async">
      </NuxtLink>
      <nav class="nav" :class="{ 'is-open': open }" id="s2-nav">
        <NuxtLink
          v-for="item in nav"
          :key="item.to"
          :to="item.to"
          :class="{ 'is-active': route.path === item.path || route.path === `/en${item.path}` }"
          @click="open = false"
        >{{ item.label }}</NuxtLink>
        <a class="nav-cta" href="#" @click.prevent="goBook">{{ t('s2.cta') }}</a>
        <a class="nav-lang" href="#" @click.prevent="toggleLocale">{{ otherLabel }}</a>
      </nav>
      <div class="header-actions">
        <a class="lang" href="#" :hreflang="nextLocale" @click.prevent="toggleLocale">{{ otherLabel }}</a>
        <a class="btn btn-primary" href="#" @click.prevent="goBook">{{ t('s2.cta') }}</a>
        <button
          class="nav-toggle"
          type="button"
          :aria-label="t('s2.menu')"
          :aria-expanded="open ? 'true' : 'false'"
          @click="open = !open"
        ><span /><span /><span /></button>
      </div>
    </div>
  </header>
</template>
