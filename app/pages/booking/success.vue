<script setup lang="ts">

definePageMeta({ layout: 'home' })
import { ArrowRight, Check } from 'lucide-vue-next'

const { t, locale } = useI18n()
const localePath = useLocalePath()
const route = useRoute()
const token = String(route.query.token || '')

interface BookingStatus {
  bookingNumber: string
  status: string
  serviceName: string
  serviceNameEn?: string | null
  serviceSlug: string
  durationMin: number
  startsAt: string
  timezone?: string
}

const data = ref<BookingStatus | null>(null)
const loadError = ref(false)
const pending = ref(true)

const manageUrl = computed(() => localePath(`/booking/manage/${token}`))

async function fetchStatus() {
  try {
    data.value = await $fetch<BookingStatus>(`/api/bookings/status/${encodeURIComponent(token)}`)
    loadError.value = false
  }
  catch {
    loadError.value = true
  }
}

onMounted(async () => {
  await fetchStatus()
  pending.value = false
})

useHead(() => ({ title: `${t('booking.successTitle')} | ${t('brand.name')}` }))

function fmtDate(iso: string): string {
  return formatDateTime(iso, intlLocale(locale.value), data.value?.timezone || DEFAULT_SALON_TIMEZONE)
}
</script>

<template>
  <div class="booking-s2 min-h-[80dvh] bg-paper px-4 py-12 text-ink dark:bg-bg dark:text-white sm:px-6 sm:py-16">
    <div class="mx-auto max-w-xl text-center">
      <div v-if="pending" role="status" class="rounded-2xl border border-line bg-sand/30 p-8 shadow-sm dark:border-white/10 dark:bg-surface">
        <div class="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-2 border-brand-blue border-t-transparent dark:border-accent" aria-hidden="true" />
        <p class="text-sm text-ink-muted dark:text-blue-100">{{ t('booking.loading') }}</p>
      </div>

      <div v-else-if="loadError || !data" class="rounded-2xl border border-line bg-sand/30 p-8 shadow-sm dark:border-white/10 dark:bg-surface">
        <h1 class="font-heading text-2xl font-medium text-ink dark:text-white sm:text-3xl">{{ t('booking.failedTitle') }}</h1>
        <p class="mt-2 text-sm text-ink-muted dark:text-blue-100">{{ t('booking.failedText') }}</p>
        <NuxtLink :to="localePath('/services')" class="mt-6 inline-flex min-h-11 items-center rounded-full bg-brand-yellow px-8 text-xs font-bold uppercase tracking-wider text-ink shadow-sm transition hover:bg-yellow-600">
          {{ t('booking.pickNewSlot') }}
        </NuxtLink>
      </div>

      <div v-else role="status" class="rounded-2xl border border-line bg-paper p-8 shadow-sm dark:border-white/10 dark:bg-surface sm:p-10">
        <div class="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-600 text-white shadow-sm" aria-hidden="true">
          <Check class="h-7 w-7" :stroke-width="2.5" />
        </div>
        <h1 class="font-heading text-3xl font-medium text-ink dark:text-white sm:text-4xl">{{ t('booking.successTitle') }}</h1>
        <p class="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-muted dark:text-blue-100">{{ t('booking.successText') }}</p>

        <dl class="mx-auto mt-7 max-w-md space-y-3 rounded-xl border border-line bg-sand/45 p-5 text-start text-xs dark:border-white/10 dark:bg-bg/50">
          <div class="flex justify-between gap-4 border-b border-line/70 pb-2.5 dark:border-white/10">
            <dt class="text-ink-muted dark:text-blue-100/75">{{ t('booking.bookingNo') }}</dt>
            <dd class="font-mono font-bold text-ink break-all dark:text-white">{{ data.bookingNumber }}</dd>
          </div>
          <div class="flex justify-between gap-4 border-b border-line/70 pb-2.5 dark:border-white/10">
            <dt class="text-ink-muted dark:text-blue-100/75">{{ t('booking.service') }}</dt>
            <dd class="font-semibold text-ink dark:text-white">{{ locale === 'en' ? (data.serviceNameEn || data.serviceName) : data.serviceName }}</dd>
          </div>
          <div class="flex justify-between gap-4 border-b border-line/70 pb-2.5 dark:border-white/10">
            <dt class="text-ink-muted dark:text-blue-100/75">{{ t('services.duration') }}</dt>
            <dd class="font-semibold tabular-nums text-ink dark:text-white">{{ data.durationMin }} {{ t('services.minutes') }}</dd>
          </div>
          <div class="flex justify-between gap-4">
            <dt class="text-ink-muted dark:text-blue-100/75">{{ t('booking.startsAt') }}</dt>
            <dd class="font-semibold text-brand-blue dark:text-accent">{{ fmtDate(data.startsAt) }}</dd>
          </div>
        </dl>

        <div class="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <NuxtLink :to="manageUrl" class="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-line bg-paper px-6 text-xs font-semibold text-ink shadow-xs transition hover:border-brand-blue dark:border-white/15 dark:bg-bg dark:text-white sm:w-auto">
            <span>{{ t('booking.manageLink') }}</span>
          </NuxtLink>
          <NuxtLink :to="localePath('/')" class="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-brand-yellow px-6 text-xs font-bold text-ink shadow-xs transition hover:bg-yellow-600 sm:w-auto">
            <span>Back to home</span>
            <ArrowRight class="h-3.5 w-3.5" aria-hidden="true" />
          </NuxtLink>
        </div>
      </div>
    </div>
  </div>
</template>
