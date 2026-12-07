<script setup lang="ts">
import {
  Activity,
  CircleDot,
  HeartPulse,
  Scissors,
  ShieldCheck,
  Smile,
  Sparkles,
  Star,
  Stethoscope,
} from 'lucide-vue-next'

interface ApiService {
  slug: string
  name: string
  nameEn?: string | null
  description?: string | null
  descriptionEn?: string | null
  durationMin?: number | null
  sortOrder?: number
}

const { locale, t } = useI18n()
const localePath = useLocalePath()

const { data: services } = await useFetch<ApiService[]>('/api/services', {
  key: 'home-services-grid',
  default: () => [],
})

const icons: Record<string, unknown> = {
  'dental-checkup': Stethoscope,
  'scaling-polishing': Sparkles,
  'dental-filling': ShieldCheck,
  'root-canal': Activity,
  'tooth-extraction': Scissors,
  'kids-dentistry': Smile,
  'teeth-whitening': Star,
  'smile-design-consultation': HeartPulse,
}

const cards = computed(() =>
  [...(services.value || [])]
    .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0))
    .slice(0, 8),
)

function iconFor(slug: string) {
  return icons[slug] || CircleDot
}

function nameFor(service: ApiService) {
  if (locale.value === 'en' && service.nameEn) return service.nameEn
  return service.name
}

function descriptionFor(service: ApiService) {
  if (locale.value === 'en') return service.descriptionEn || service.description || ''
  return service.description || ''
}
</script>

<template>
  <section id="services" class="lp-motif-arc relative overflow-hidden bg-ink py-14 text-paper sm:py-20">
    <div class="relative z-10 mx-auto w-full max-w-[1200px] px-5 sm:px-8">
      <div class="grid items-end gap-6 lg:grid-cols-12">
        <div class="lg:col-span-7">
          <p class="flex items-center gap-2 text-sm font-bold text-sorriso-yellow">
            <span class="h-1.5 w-1.5 rounded-full bg-sorriso-yellow" aria-hidden="true" />
            {{ $t('home.services.eyebrow') }}
          </p>
          <h2 class="mt-4 text-[clamp(1.7rem,3.1vw,2.6rem)] font-black leading-[1.3] text-white">
            {{ $t('home.services.title') }}
          </h2>
        </div>
        <p class="text-[15px] leading-[1.9] text-paper/60 lg:col-span-5">
          {{ $t('home.services.subtitle') }}
        </p>
      </div>

      <div v-if="cards.length" class="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <NuxtLink
          v-for="service in cards"
          :key="service.slug"
          :to="localePath(`/booking/${service.slug}`)"
          class="group flex flex-col rounded-2xl border border-white/10 bg-white/[0.04] p-5 transition-colors hover:border-sorriso-yellow/40 hover:bg-white/[0.07] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sorriso-yellow"
        >
          <span class="flex h-10 w-10 items-center justify-center rounded-xl bg-sorriso-yellow/12 text-sorriso-yellow">
            <component :is="iconFor(service.slug)" class="h-5 w-5" aria-hidden="true" />
          </span>
          <h3 class="mt-4 text-base font-extrabold text-white">{{ nameFor(service) }}</h3>
          <p class="mt-2 flex-1 text-[13px] leading-[1.8] text-paper/55">
            {{ descriptionFor(service) }}
          </p>
          <span class="mt-4 text-[12px] font-bold text-sorriso-yellow/90 group-hover:text-sorriso-yellow">
            {{ $t('home.services.ctaBook') }} ←
          </span>
        </NuxtLink>
      </div>

      <p v-else class="mt-10 rounded-2xl border border-white/10 bg-white/[0.04] p-6 text-sm text-paper/60">
        {{ $t('home.services.empty') }}
      </p>
    </div>
  </section>
</template>
