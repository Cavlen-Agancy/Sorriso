<script setup lang="ts">
import { MapPin, Clock, MessageCircle } from 'lucide-vue-next'
import { CLINIC } from '~/composables/useHomeClinic'

interface ApiService {
  id: string
  slug: string
  name: string
  nameEn?: string | null
}

const year = new Date().getFullYear()

const { data: services } = await useFetch<ApiService[]>('/api/services', {
  key: 'home-services-list',
  default: () => [],
})

const footerServices = computed(() => (services.value ?? []).slice(0, 4))

const quickLinks = [
  { to: '/services', key: 'home.footer.servicesTitle' },
  { to: '/#team', key: 'home.nav.team' },
  { to: '/#rating', key: 'home.nav.rating' },
  { to: '/booking', key: 'home.nav.bookNow' },
]
</script>

<template>
  <footer class="bg-ink text-paper/70">
    <div class="mx-auto w-full max-w-[1200px] px-5 pb-28 pt-14 sm:px-8 lg:pb-14">
      <div class="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
        <!-- Brand -->
        <div>
          <img
            src="/brand/logo-white-transparent-small.png"
            :alt="$t('home.brand.name')"
            class="h-11 w-auto object-contain"
            width="180"
            height="44"
          >
          <p class="mt-4 max-w-[16rem] text-[13px] leading-[1.95] text-paper/55">
            {{ $t('home.footer.description') }}
          </p>
        </div>

        <!-- Quick links -->
        <nav :aria-label="$t('home.footer.quickLinks')">
          <h3 class="text-sm font-extrabold text-paper">
            {{ $t('home.footer.quickLinks') }}
          </h3>
          <ul class="mt-4 space-y-2.5 text-[13px]">
            <li v-for="link in quickLinks" :key="link.to">
              <NuxtLink :to="link.to" class="transition-colors hover:text-sorriso-yellow">
                {{ $t(link.key) }}
              </NuxtLink>
            </li>
          </ul>
        </nav>

        <!-- Services from the live DB -->
        <nav :aria-label="$t('home.footer.servicesTitle')">
          <h3 class="text-sm font-extrabold text-paper">
            {{ $t('home.footer.servicesTitle') }}
          </h3>
          <ul class="mt-4 space-y-2.5 text-[13px]">
            <li v-for="service in footerServices" :key="service.id">
              <NuxtLink :to="`/booking/${service.slug}`" class="transition-colors hover:text-sorriso-yellow">
                {{ service.name }}
              </NuxtLink>
            </li>
          </ul>
        </nav>

        <!-- Contact: only fields that actually have data are rendered -->
        <div>
          <h3 class="text-sm font-extrabold text-paper">
            {{ $t('home.footer.contactTitle') }}
          </h3>
          <ul class="mt-4 space-y-3 text-[13px]">
            <li v-if="CLINIC.address" class="flex items-start gap-2">
              <MapPin class="mt-0.5 h-4 w-4 shrink-0 text-sorriso-yellow" aria-hidden="true" />
              <span>{{ CLINIC.address }}</span>
            </li>
            <li v-if="CLINIC.hours" class="flex items-start gap-2">
              <Clock class="mt-0.5 h-4 w-4 shrink-0 text-sorriso-yellow" aria-hidden="true" />
              <span>{{ CLINIC.hours }}</span>
            </li>
            <li v-if="CLINIC.phone">
              <a :href="`tel:${CLINIC.phone}`" class="flex items-start gap-2 transition-colors hover:text-sorriso-yellow">
                <MessageCircle class="mt-0.5 h-4 w-4 shrink-0 text-sorriso-yellow" aria-hidden="true" />
                <span dir="ltr">{{ CLINIC.phone }}</span>
              </a>
            </li>
            <li v-if="CLINIC.whatsapp">
              <a :href="`https://wa.me/${CLINIC.whatsapp}`" class="flex items-start gap-2 transition-colors hover:text-sorriso-yellow">
                <MessageCircle class="mt-0.5 h-4 w-4 shrink-0 text-sorriso-yellow" aria-hidden="true" />
                <span>{{ $t('home.footer.whatsapp') }}</span>
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div class="mt-12 flex flex-col items-center gap-2 border-t border-white/10 pt-6 text-center text-[12px] text-paper/40 sm:flex-row sm:justify-between sm:text-start">
        <p>© {{ year }} {{ $t('home.footer.rights') }}</p>
        <p>{{ $t('home.brand.tagline') }}</p>
      </div>
    </div>
  </footer>
</template>
