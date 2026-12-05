<script setup lang="ts">
import { MapPin, Clock, Phone } from 'lucide-vue-next'

const year = new Date().getFullYear()

const links = [
  { href: '#care', key: 'home.nav.care' },
  { href: '#experience', key: 'home.nav.experience' },
  { href: '#first-visit', key: 'home.nav.firstVisit' },
  { href: '#rating', key: 'home.nav.rating' },
]

function scrollToSection(href: string) {
  const el = document.querySelector(href)
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}
</script>

<template>
  <footer class="relative bg-sorriso-ink text-sorriso-ivory">
    <div class="mx-auto max-w-6xl px-4 pb-28 pt-10 sm:px-6 lg:pb-12">
      <div class="rounded-[2rem] border border-white/10 bg-sorriso-navy/50 p-6 sm:p-10">
        <div class="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
          <div class="space-y-3">
            <div class="flex items-center gap-3">
              <img
                src="/brand/logo-white-transparent-small.png"
                :alt="$t('home.brand.name')"
                class="h-10 w-auto object-contain"
              >
              <span class="rounded-full bg-sorriso-blue/25 px-3 py-1 text-xs font-semibold text-sorriso-mist">
                {{ $t('home.brand.tagline') }}
              </span>
            </div>

            <div class="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-sorriso-mist/85">
              <span class="inline-flex items-center gap-2">
                <MapPin class="h-4 w-4 shrink-0 text-sorriso-yellow" />
                <span>{{ $t('home.brand.address') }}</span>
              </span>

              <span v-if="CLINIC.phone" class="inline-flex items-center gap-2">
                <Phone class="h-4 w-4 shrink-0 text-sorriso-yellow" />
                <a :href="`tel:${CLINIC.phone}`" class="hover:text-white">{{ CLINIC.phone }}</a>
              </span>

              <span v-if="CLINIC.hours" class="inline-flex items-center gap-2">
                <Clock class="h-4 w-4 shrink-0 text-sorriso-yellow" />
                <span>{{ CLINIC.hours }}</span>
              </span>
            </div>
          </div>

          <nav class="flex flex-wrap items-center gap-2 sm:gap-3" aria-label="روابط التذييل">
            <a
              v-for="item in links"
              :key="item.href"
              :href="item.href"
              class="rounded-full bg-white/5 px-4 py-2 text-xs font-semibold text-sorriso-ivory/85 transition-colors hover:bg-white/10 hover:text-sorriso-yellow sm:text-sm"
              @click.prevent="scrollToSection(item.href)"
            >
              {{ $t(item.key) }}
            </a>
          </nav>
        </div>

        <div class="mt-8 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-5 text-xs text-sorriso-mist/60 sm:flex-row sm:items-center">
          <p>© {{ year }} {{ $t('home.footer.rights') }}</p>
          <p>{{ $t('home.brand.addressShort') }}</p>
        </div>
      </div>
    </div>
  </footer>
</template>
