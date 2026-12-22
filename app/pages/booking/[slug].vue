<script setup lang="ts">

definePageMeta({ layout: 'home' })
import {
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  Sparkles,
  Sun,
  Sunrise,
  Sunset,
} from 'lucide-vue-next'
import IconWhatsApp from '~/components/icons/IconWhatsApp.vue'

const { t, te, locale } = useI18n()
const localePath = useLocalePath()
const route = useRoute()
const slug = String(route.params.slug)
const { hasMarketingConsent, getMetaCookie } = useCookieConsent()
const { trackViewContent, trackBookingStarted } = useMetaEvents()

const { data: service, error } = await useAsyncData(`booking-service-${slug}`, () =>
  $fetch<any>(`/api/services/${slug}`).then(v => v ?? null),
)

if (error.value || !service.value) {
  throw createError({ statusCode: 404, statusMessage: 'Service not found', fatal: true })
}

const serviceDisplayName = computed(() => {
  const srv: any = service.value
  const fallback = srv?.name || ''
  if (locale.value === 'en' && srv?.nameEn) return srv.nameEn
  if (!srv?.slug) return fallback
  const key = `serviceNames.${srv.slug}`
  try {
    if (te(key)) {
      const translated = t(key) as string
      if (translated && translated !== key) return translated
    }
  }
  catch { /* fallback to DB name */ }
  return fallback
})

const serviceDescription = computed(() => {
  const srv: any = service.value
  if (locale.value === 'en' && srv?.descriptionEn) return srv.descriptionEn
  return srv?.description || srv?.descriptionEn || ''
})

useHead(() => ({
  title: `${serviceDisplayName.value || service.value.name} | ${t('brand.name')}`,
}))

const date = ref('')
const form = reactive({ name: '', phone: '', email: '', note: '', whatsappReminder: false, acceptTerms: false })
const formError = ref('')
const slots = ref<{ startsAt: string, available: boolean }[]>([])
const slotsPending = ref(false)
const selectedStart = ref('')
const creating = ref(false)

const { data: bookingConfig } = await useAsyncData('booking-config', () =>
  $fetch<any>('/api/settings/booking-public').then(v => v ?? null).catch(() => null),
)
const salonTimezone = ref(String(bookingConfig.value?.timezone || DEFAULT_SALON_TIMEZONE))
const horizonDays = ref(Number(bookingConfig.value?.horizonDays) || 60)
const minDate = ref(todayInZone(salonTimezone.value))
date.value = minDate.value
const maxDate = computed(() => addDaysToDayStr(minDate.value, Math.max(0, horizonDays.value - 1)))
const idempotencyKey = ref('')

const windowOffset = ref(0)
const visibleDays = computed(() => {
  const days: { iso: string, weekday: string, dayNum: string, month: string, tag: string }[] = []
  for (let i = 0; i < 7; i++) {
    const offset = windowOffset.value + i
    const iso = addDaysToDayStr(minDate.value, offset)
    if (iso > maxDate.value) break
    const d = new Date(`${iso}T12:00:00Z`)
    const weekday = new Intl.DateTimeFormat(intlLocale(locale.value), { weekday: 'short', timeZone: 'UTC' }).format(d)
    const dayNum = new Intl.DateTimeFormat(intlLocale(locale.value), { day: 'numeric', timeZone: 'UTC' }).format(d)
    const month = new Intl.DateTimeFormat(intlLocale(locale.value), { month: 'short', timeZone: 'UTC' }).format(d)
    const tag = offset === 0 ? t('bkg.today') : offset === 1 ? t('bkg.tomorrow') : month
    days.push({ iso, weekday, dayNum, month, tag })
  }
  return days
})

const canPrevWeek = computed(() => windowOffset.value > 0)
const canNextWeek = computed(() => addDaysToDayStr(minDate.value, windowOffset.value + 7) <= maxDate.value)

function shiftWindow(delta: number) {
  const next = Math.max(0, windowOffset.value + delta)
  if (addDaysToDayStr(minDate.value, next) <= maxDate.value) {
    windowOffset.value = next
  }
}

function goToNextDay() {
  const nextDay = addDaysToDayStr(date.value, 1)
  if (nextDay <= maxDate.value) {
    date.value = nextDay
    const lastVisible = visibleDays.value[visibleDays.value.length - 1]?.iso
    if (lastVisible && nextDay > lastVisible) {
      shiftWindow(7)
    }
  }
}

interface StaffOption { id: string, displayName: string, imagePath: string | null, sortOrder: number }
const staffOptions = ref<StaffOption[]>([])
const selectedStaff = ref('any')

const selectedStaffLabel = computed(() => {
  if (selectedStaff.value === 'any') return t('booking.anyStaff')
  return staffOptions.value.find(s => s.id === selectedStaff.value)?.displayName || t('booking.anyStaff')
})

const { data: contact } = await useAsyncData(`booking-contact-${slug}`, () =>
  $fetch<any>('/api/settings/contact').then(v => v ?? null).catch(() => null),
)
const waBookUrl = computed(() => {
  const raw = toWhatsAppIntl(contact.value?.contactWhatsapp || '')
  if (!raw) return ''
  const name = serviceDisplayName.value || service.value?.name || ''
  const msg = t('bkg.waMessage', { service: name })
  return `https://wa.me/${raw}?text=${encodeURIComponent(msg)}`
})

async function loadStaff() {
  try {
    const res = await $fetch<{ staff: StaffOption[] }>(`/api/staff?${new URLSearchParams({ service: slug })}`)
    staffOptions.value = res.staff || []
  }
  catch {
    staffOptions.value = []
  }
}

const cancelWindowHours = ref(24)
async function loadSlots() {
  slotsPending.value = true
  formError.value = ''
  selectedStart.value = ''
  idempotencyKey.value = ''
  try {
    const res = await $fetch<{
      slots: { startsAt: string, available: boolean }[]
      cancelWindowHours?: number
      timezone?: string
      horizonDays?: number
    }>(`/api/availability?${new URLSearchParams({ service: slug, date: date.value, staff: selectedStaff.value })}`)
    slots.value = res.slots || []
    if (typeof res.cancelWindowHours === 'number') cancelWindowHours.value = res.cancelWindowHours
    if (res.timezone) salonTimezone.value = res.timezone
    if (typeof res.horizonDays === 'number') horizonDays.value = res.horizonDays
  }
  catch (e: any) {
    slots.value = []
    formError.value = e?.data?.message || e?.data?.statusMessage || t('bkg.errLoadSlots')
  }
  finally {
    slotsPending.value = false
  }
}

await loadStaff()
await loadSlots()
watch(date, loadSlots)
watch(selectedStaff, loadSlots)
watch(selectedStart, () => { idempotencyKey.value = '' })

onMounted(() => {
  if (service.value) {
    trackViewContent({
      content_name: serviceDisplayName.value || service.value.name,
      content_category: service.value.section,
    })
  }
})

function slotLabel(iso: string): string {
  return formatTimeInZone(iso, salonTimezone.value, locale.value)
}

function slotHour(iso: string): number {
  const label = formatTimeInZone(iso, salonTimezone.value, 'en-GB')
  const h = Number.parseInt(label.split(':')[0] || '0', 10)
  return Number.isNaN(h) ? 12 : h
}

function slotDay(iso: string): string {
  return formatDateInZone(iso, salonTimezone.value, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }, locale.value)
}

const formattedSelectedDate = computed(() => {
  if (!date.value) return ''
  const d = new Date(`${date.value}T12:00:00Z`)
  return new Intl.DateTimeFormat(intlLocale(locale.value), {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  }).format(d)
})

const datePillLabel = computed(() => {
  if (!date.value) return t('booking.pickSlot')
  const d = new Date(`${date.value}T12:00:00Z`)
  return new Intl.DateTimeFormat(intlLocale(locale.value), {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  }).format(d)
})

function openDatePicker(e: MouseEvent) {
  const el = e.currentTarget as (HTMLInputElement & { showPicker?: () => void }) | null
  if (el && typeof el.showPicker === 'function') {
    try { el.showPicker() } catch { /* browser refused, the native click still works */ }
  }
}

const groupedSlots = computed(() => {
  const morning: typeof slots.value = []
  const afternoon: typeof slots.value = []
  const evening: typeof slots.value = []
  for (const s of slots.value) {
    const h = slotHour(s.startsAt)
    if (h < 12) morning.push(s)
    else if (h < 17) afternoon.push(s)
    else evening.push(s)
  }
  return [
    { key: 'morning', label: t('booking.morning'), icon: Sunrise, items: morning },
    { key: 'afternoon', label: t('booking.afternoon'), icon: Sun, items: afternoon },
    { key: 'evening', label: t('booking.evening'), icon: Sunset, items: evening },
  ].filter(g => g.items.length > 0)
})

const hasAvailableSlot = computed(() => slots.value.some(s => s.available))
const detailsReady = computed(() => Boolean(form.name.trim() && form.phone.trim() && form.acceptTerms))

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function makeIdempotencyKey(): string {
  const c = globalThis.crypto
  if (c?.randomUUID) return c.randomUUID()
  const bytes = new Uint8Array(16)
  if (c?.getRandomValues) {
    c.getRandomValues(bytes)
  }
  else {
    for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256)
  }
  const b6 = bytes[6] ?? 0
  const b8 = bytes[8] ?? 0
  bytes[6] = (b6 & 0x0f) | 0x40
  bytes[8] = (b8 & 0x3f) | 0x80
  const hex = Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('')
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
}

async function createBooking() {
  formError.value = ''
  if (!form.name.trim() || !form.phone.trim()) {
    formError.value = t('bkg.errNamePhone')
    return
  }
  if (form.email.trim() && !EMAIL_RE.test(form.email.trim())) {
    formError.value = t('bkg.errEmail')
    return
  }
  if (!selectedStart.value) {
    formError.value = t('bkg.errPickSlot')
    return
  }
  if (!form.acceptTerms) {
    formError.value = t('booking.consentRequired')
    return
  }
  creating.value = true
  if (!idempotencyKey.value) {
    idempotencyKey.value = makeIdempotencyKey()
  }
  try {
    const res = await $fetch<{ token: string }>('/api/bookings', {
      method: 'POST',
      body: {
        serviceSlug: slug,
        customerName: form.name.trim(),
        customerPhone: form.phone.trim(),
        customerEmail: form.email.trim() || undefined,
        startsAt: selectedStart.value,
        locale: locale.value,
        acceptTerms: form.acceptTerms,
        acceptPrivacy: form.acceptTerms,
        whatsappReminder: form.whatsappReminder,
        staffId: selectedStaff.value === 'any' ? undefined : selectedStaff.value,
        note: form.note.trim() || undefined,
        marketingConsent: hasMarketingConsent.value,
        fbp: hasMarketingConsent.value ? (getMetaCookie('_fbp') || undefined) : undefined,
        fbc: hasMarketingConsent.value ? (getMetaCookie('_fbc') || undefined) : undefined,
        idempotencyKey: idempotencyKey.value,
      },
    })
    trackBookingStarted({
      content_name: serviceDisplayName.value || service.value?.name,
      content_category: service.value?.section,
    }, `booking-started-${res.token}`)
    await navigateTo(localePath(`/booking/success?token=${encodeURIComponent(res.token)}`))
  }
  catch (e: any) {
    const msg = e?.data?.message || e?.data?.statusMessage || ''
    const status = e?.statusCode ?? e?.data?.statusCode
    formError.value = status === 409
      ? t('booking.slotTaken')
      : status === 503
        ? t('booking.blocked')
        : (msg || t('booking.createFailed'))
  }
  finally {
    creating.value = false
  }
}
</script>

<template>
  <div class="booking-s2 min-h-[100dvh] bg-paper text-ink dark:bg-bg dark:text-white">
    <div class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <nav class="mb-6 flex flex-wrap items-center gap-1.5 text-xs font-medium text-ink-muted dark:text-blue-100/80" :aria-label="t('bkg.breadcrumb')">
        <NuxtLink :to="localePath('/')" class="transition-colors hover:text-brand-blue dark:hover:text-accent">{{ t('nav.home') }}</NuxtLink>
        <span class="text-ink-muted/50 dark:text-blue-100/40" aria-hidden="true">/</span>
        <NuxtLink :to="localePath('/services')" class="transition-colors hover:text-brand-blue dark:hover:text-accent">{{ t('nav.services') }}</NuxtLink>
        <span class="text-ink-muted/50 dark:text-blue-100/40" aria-hidden="true">/</span>
        <span class="font-semibold text-ink dark:text-white" aria-current="page">{{ serviceDisplayName }}</span>
      </nav>

      <!-- 4-Step Progress Indicator -->
      <ol class="relative mx-auto mb-10 grid max-w-xl grid-cols-4 px-2" :aria-label="t('bkg.progress')">
        <div class="absolute left-10 right-10 top-4 -translate-y-1/2 h-[2px] bg-line dark:bg-white/15" aria-hidden="true" />
        <li class="relative z-10 flex flex-col items-center text-center">
          <div class="flex h-8 w-8 items-center justify-center rounded-full bg-brand-blue text-xs font-bold text-white shadow-xs">
            <Check class="h-4 w-4" aria-hidden="true" />
          </div>
          <span class="mt-1.5 text-[11px] font-semibold text-brand-blue dark:text-accent">{{ t('bkg.stepTreatment') }}</span>
        </li>
        <li class="relative z-10 flex flex-col items-center text-center">
          <div
            class="flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold shadow-xs transition-colors"
            :class="selectedStart
              ? 'bg-brand-blue text-white'
              : 'bg-brand-yellow text-ink ring-4 ring-brand-yellow/25'"
          >
            <Check v-if="selectedStart" class="h-4 w-4" aria-hidden="true" />
            <span v-else>2</span>
          </div>
          <span class="mt-1.5 text-[11px] font-semibold" :class="selectedStart ? 'text-brand-blue dark:text-accent' : 'text-ink dark:text-white'">{{ t('bkg.stepTimeSlot') }}</span>
        </li>
        <li class="relative z-10 flex flex-col items-center text-center">
          <div
            class="flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold shadow-xs transition-colors"
            :class="detailsReady
              ? 'bg-brand-blue text-white'
              : selectedStart
                ? 'bg-brand-yellow text-ink ring-4 ring-brand-yellow/25'
                : 'border border-line bg-sand text-ink-muted dark:border-white/15 dark:bg-surface dark:text-blue-100/70'"
          >
            <Check v-if="detailsReady" class="h-4 w-4" aria-hidden="true" />
            <span v-else>3</span>
          </div>
          <span class="mt-1.5 text-[11px] font-semibold" :class="selectedStart ? 'text-ink dark:text-white' : 'text-ink-muted dark:text-blue-100/70'">{{ t('bkg.stepDetails') }}</span>
        </li>
        <li class="relative z-10 flex flex-col items-center text-center">
          <div
            class="flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold shadow-xs transition-colors"
            :class="creating
              ? 'bg-brand-yellow text-ink ring-4 ring-brand-yellow/25'
              : 'border border-line bg-sand text-ink-muted dark:border-white/15 dark:bg-surface dark:text-blue-100/70'"
          >
            4
          </div>
          <span class="mt-1.5 text-[11px] font-semibold" :class="creating ? 'text-ink dark:text-white' : 'text-ink-muted dark:text-blue-100/70'">{{ t('bkg.stepConfirm') }}</span>
        </li>
      </ol>

      <div class="grid items-start gap-8 lg:grid-cols-[1fr_340px]">
        <div class="min-w-0 space-y-6">
          <div class="flex items-center gap-4 rounded-2xl border border-line bg-sand/70 p-5 shadow-xs dark:border-white/10 dark:bg-surface lg:hidden">
            <img
              v-if="service.coverImagePath"
              :src="service.coverImagePath"
              :alt="serviceDisplayName"
              class="h-[72px] w-[72px] shrink-0 rounded-xl border border-line object-cover dark:border-white/10"
              loading="eager"
              decoding="async"
              width="144"
              height="144"
            />
            <div class="min-w-0 flex-1">
              <h1 class="font-heading text-2xl font-medium leading-tight text-ink dark:text-white sm:text-3xl">
                {{ serviceDisplayName }}
              </h1>
              <p class="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted dark:text-blue-100">
                <Clock class="h-3.5 w-3.5" aria-hidden="true" />
                <span>{{ service.durationMin }} {{ t('services.minutes') }}</span>
              </p>
            </div>
          </div>

          <div
            v-if="formError"
            role="alert"
            class="rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs font-medium text-rose-800 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-200"
          >
            {{ formError }}
          </div>

          <!-- 1. Staff Picker -->
          <section class="rounded-2xl border border-line bg-paper p-5 shadow-xs dark:border-white/10 dark:bg-surface sm:p-7">
            <div class="mb-4 flex items-center justify-between gap-2">
              <h2 class="font-heading text-xl font-medium text-ink dark:text-white sm:text-2xl">{{ t('booking.pickStaff') }}</h2>
              <span class="text-xs font-medium text-ink-muted dark:text-blue-100/75">{{ t('bkg.optional') }}</span>
            </div>

            <p v-if="!staffOptions.length" class="text-xs text-ink-muted dark:text-blue-100/80">{{ t('booking.noStaff') }}</p>
            <div v-else class="grid grid-cols-1 gap-3 sm:grid-cols-2" role="radiogroup" :aria-label="t('booking.pickStaff')">
              <button
                type="button"
                role="radio"
                :aria-checked="selectedStaff === 'any'"
                class="flex min-h-[60px] items-center gap-3 rounded-xl border p-3.5 text-start transition active:scale-[0.98]"
                :class="selectedStaff === 'any'
                  ? 'border-brand-blue bg-brand-blue/10 ring-1 ring-brand-blue dark:border-accent dark:bg-accent/15 dark:ring-accent'
                  : 'border-line bg-sand/30 hover:border-brand-blue dark:border-white/10 dark:bg-bg/40 dark:hover:border-accent'"
                @click="selectedStaff = 'any'"
              >
                <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-blue/10 text-brand-blue dark:bg-accent/20 dark:text-accent" aria-hidden="true">
                  <Sparkles class="h-4 w-4" />
                </span>
                <span class="min-w-0 flex-1">
                  <span class="block truncate text-sm font-semibold text-ink dark:text-white">{{ t('booking.anyStaff') }}</span>
                  <span class="block text-[11px] text-ink-muted dark:text-blue-100/75">{{ t('bkg.fastest') }}</span>
                </span>
                <Check v-if="selectedStaff === 'any'" class="h-4 w-4 shrink-0 text-brand-blue dark:text-accent" aria-hidden="true" />
              </button>

              <button
                v-for="st in staffOptions"
                :key="st.id"
                type="button"
                role="radio"
                :aria-checked="selectedStaff === st.id"
                class="flex min-h-[60px] items-center gap-3 rounded-xl border p-3.5 text-start transition active:scale-[0.98]"
                :class="selectedStaff === st.id
                  ? 'border-brand-blue bg-brand-blue/10 ring-1 ring-brand-blue dark:border-accent dark:bg-accent/15 dark:ring-accent'
                  : 'border-line bg-sand/30 hover:border-brand-blue dark:border-white/10 dark:bg-bg/40 dark:hover:border-accent'"
                @click="selectedStaff = st.id"
              >
                <img
                  v-if="st.imagePath"
                  :src="st.imagePath"
                  width="80" height="80"
                  :alt="st.displayName"
                  class="h-10 w-10 shrink-0 rounded-full border border-line object-cover dark:border-white/15"
                  loading="lazy"
                  decoding="async"
                />
                <span v-else class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-blue/10 text-sm font-bold text-brand-blue dark:bg-accent/20 dark:text-accent" aria-hidden="true">
                  {{ st.displayName.slice(0, 1).toUpperCase() }}
                </span>
                <span class="min-w-0 flex-1">
                  <span class="block truncate text-sm font-semibold text-ink dark:text-white">{{ st.displayName }}</span>
                </span>
                <Check v-if="selectedStaff === st.id" class="h-4 w-4 shrink-0 text-brand-blue dark:text-accent" aria-hidden="true" />
              </button>
            </div>
          </section>

          <!-- 2. Date Strip + Grouped Slots -->
          <section class="rounded-2xl border border-line bg-paper p-5 shadow-xs dark:border-white/10 dark:bg-surface sm:p-7">
            <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 class="font-heading text-xl font-medium text-ink dark:text-white sm:text-2xl">{{ t('booking.pickSlot') }}</h2>
              <label class="relative inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-line bg-sand/50 px-3.5 py-2 text-xs font-semibold text-ink transition hover:border-brand-blue focus-within:ring-2 focus-within:ring-brand-blue/40 dark:border-white/15 dark:bg-bg dark:text-white dark:hover:border-accent">
                <Calendar class="h-3.5 w-3.5 shrink-0 text-brand-blue dark:text-accent" aria-hidden="true" />
                <span class="whitespace-nowrap">{{ datePillLabel }}</span>
                <input
                  v-model="date"
                  type="date"
                  :min="minDate"
                  :max="maxDate"
                  :aria-label="t('booking.pickSlot')"
                  class="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                  @click="openDatePicker"
                >
              </label>
            </div>

            <div class="mb-6 flex items-center gap-1.5">
              <button
                type="button"
                :disabled="!canPrevWeek"
                :aria-label="t('bkg.prevWeek')"
                class="flex h-11 w-9 shrink-0 items-center justify-center rounded-xl border border-line bg-sand/40 text-ink transition hover:border-brand-blue disabled:cursor-not-allowed disabled:opacity-35 dark:border-white/10 dark:bg-bg/50 dark:text-white"
                @click="shiftWindow(-7)"
              >
                <ChevronLeft class="h-4 w-4" aria-hidden="true" />
              </button>

              <div class="grid flex-1 grid-cols-4 gap-1.5 sm:grid-cols-7">
                <button
                  v-for="day in visibleDays"
                  :key="day.iso"
                  type="button"
                  class="flex min-h-[64px] flex-col items-center justify-center rounded-xl border px-1.5 py-2 text-center transition active:scale-[0.97]"
                  :class="date === day.iso
                    ? 'border-brand-blue bg-brand-blue text-white shadow-xs dark:border-accent dark:bg-accent dark:text-ink'
                    : 'border-line bg-sand/30 text-ink hover:border-brand-blue dark:border-white/10 dark:bg-bg/40 dark:text-white dark:hover:border-accent'"
                  @click="date = day.iso"
                >
                  <span class="text-[10px] font-semibold uppercase tracking-wider opacity-80">{{ day.weekday }}</span>
                  <span class="mt-0.5 text-base font-bold tabular-nums leading-none">{{ day.dayNum }}</span>
                  <span class="mt-1 text-[10px] opacity-75">{{ day.tag }}</span>
                </button>
              </div>

              <button
                type="button"
                :disabled="!canNextWeek"
                :aria-label="t('bkg.nextWeek')"
                class="flex h-11 w-9 shrink-0 items-center justify-center rounded-xl border border-line bg-sand/40 text-ink transition hover:border-brand-blue disabled:cursor-not-allowed disabled:opacity-35 dark:border-white/10 dark:bg-bg/50 dark:text-white"
                @click="shiftWindow(7)"
              >
                <ChevronRight class="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div v-if="slotsPending" role="status" class="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
              <div v-for="i in 8" :key="i" class="h-11 animate-pulse rounded-xl bg-sand/80 dark:bg-bg/60" />
            </div>

            <div
              v-else-if="!slots.length || !hasAvailableSlot"
              class="rounded-xl border border-dashed border-line bg-sand/35 p-6 text-center dark:border-white/15 dark:bg-bg/40"
            >
              <p class="text-sm font-medium text-ink dark:text-white">{{ t('booking.noSlots') }}</p>
              <button
                v-if="date < maxDate"
                type="button"
                class="mt-3 inline-flex min-h-11 items-center gap-1.5 rounded-full border border-brand-blue px-5 text-xs font-semibold text-brand-blue transition hover:bg-brand-blue/10 dark:border-accent dark:text-accent"
                @click="goToNextDay"
              >
                <span>{{ t('bkg.checkNextDay') }}</span>
                <ChevronRight class="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            <div v-else class="space-y-5">
              <div v-for="group in groupedSlots" :key="group.key">
                <div class="mb-2.5 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted dark:text-blue-100/75">
                  <component :is="group.icon" class="h-3.5 w-3.5 text-brand-blue dark:text-accent" aria-hidden="true" />
                  <span>{{ group.label }}</span>
                </div>
                <div class="grid grid-cols-3 gap-2 sm:grid-cols-4">
                  <button
                    v-for="s in group.items"
                    :key="s.startsAt"
                    type="button"
                    :disabled="!s.available"
                    class="min-h-11 rounded-xl border px-2 py-2 text-xs font-bold tabular-nums transition active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-35"
                    :class="selectedStart === s.startsAt
                      ? 'border-brand-yellow bg-brand-yellow text-ink shadow-sm ring-2 ring-brand-yellow/40'
                      : 'border-line bg-sand/30 text-ink hover:border-brand-blue dark:border-white/10 dark:bg-bg/50 dark:text-white dark:hover:border-accent'"
                    :title="slotDay(s.startsAt)"
                    :aria-label="s.available ? slotLabel(s.startsAt) : `${slotLabel(s.startsAt)} — ${t('booking.booked')}`"
                    @click="selectedStart = s.startsAt"
                  >
                    {{ slotLabel(s.startsAt) }}
                    <span v-if="!s.available" class="block text-[10px] font-medium opacity-75">{{ t('booking.booked') }}</span>
                  </button>
                </div>
              </div>
            </div>
          </section>

          <!-- 3. Patient Details Form -->
          <section class="rounded-2xl border border-line bg-paper p-5 shadow-xs dark:border-white/10 dark:bg-surface sm:p-7">
            <h2 class="mb-5 font-heading text-xl font-medium text-ink dark:text-white sm:text-2xl">{{ t('booking.yourDetails') }}</h2>
            <div class="grid gap-4 sm:grid-cols-2">
              <label class="block">
                <span class="mb-1.5 block text-xs font-semibold text-ink dark:text-blue-100">{{ t('booking.name') }} *</span>
                <input
                  v-model="form.name"
                  type="text"
                  name="customerName"
                  autocomplete="name"
                  spellcheck="false"
                  :placeholder="t('bkg.namePlaceholder')"
                  class="h-11 w-full rounded-xl border border-line bg-sand/30 px-3.5 text-sm text-ink transition-colors placeholder:text-ink-muted/60 focus:border-brand-blue focus:bg-paper focus:outline-none focus:ring-2 focus:ring-brand-blue/20 dark:border-white/15 dark:bg-bg/60 dark:text-white dark:placeholder:text-blue-100/45 dark:focus:border-accent"
                />
              </label>

              <label class="block">
                <span class="mb-1.5 block text-xs font-semibold text-ink dark:text-blue-100">{{ t('booking.phone') }} *</span>
                <input
                  v-model="form.phone"
                  type="tel"
                  name="customerPhone"
                  autocomplete="tel"
                  placeholder="+20 100 000 0000"
                  dir="ltr"
                  class="h-11 w-full rounded-xl border border-line bg-sand/30 px-3.5 text-sm text-ink transition-colors placeholder:text-ink-muted/60 focus:border-brand-blue focus:bg-paper focus:outline-none focus:ring-2 focus:ring-brand-blue/20 dark:border-white/15 dark:bg-bg/60 dark:text-white dark:placeholder:text-blue-100/45 dark:focus:border-accent"
                />
              </label>

              <label class="block">
                <span class="mb-1.5 block text-xs font-semibold text-ink dark:text-blue-100">{{ t('booking.email') }}</span>
                <input
                  v-model="form.email"
                  type="email"
                  name="customerEmail"
                  autocomplete="email"
                  spellcheck="false"
                  :placeholder="t('bkg.emailPlaceholder')"
                  dir="ltr"
                  class="h-11 w-full rounded-xl border border-line bg-sand/30 px-3.5 text-sm text-ink transition-colors placeholder:text-ink-muted/60 focus:border-brand-blue focus:bg-paper focus:outline-none focus:ring-2 focus:ring-brand-blue/20 dark:border-white/15 dark:bg-bg/60 dark:text-white dark:placeholder:text-blue-100/45 dark:focus:border-accent"
                />
              </label>

              <label class="block">
                <span class="mb-1.5 block text-xs font-semibold text-ink dark:text-blue-100">{{ t('booking.note') }}</span>
                <textarea
                  v-model="form.note"
                  name="customerNote"
                  rows="3"
                  maxlength="1000"
                  :placeholder="t('bkg.notesPlaceholder')"
                  class="w-full resize-none rounded-xl border border-line bg-sand/30 px-3.5 py-3 text-sm leading-relaxed text-ink transition-colors placeholder:text-ink-muted/60 focus:border-brand-blue focus:bg-paper focus:outline-none focus:ring-2 focus:ring-brand-blue/20 dark:border-white/15 dark:bg-bg/60 dark:text-white dark:placeholder:text-blue-100/45 dark:focus:border-accent"
                />
              </label>
            </div>

            <label class="mt-5 flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border border-transparent px-1 py-1.5">
              <input v-model="form.whatsappReminder" type="checkbox" class="h-4 w-4 rounded accent-brand-blue" />
              <span class="text-xs text-ink-muted dark:text-blue-100/90">{{ t('booking.waReminderOptIn') }}</span>
            </label>

            <label class="mt-2 flex cursor-pointer items-start gap-3 rounded-xl border border-line bg-sand/50 p-4 dark:border-white/10 dark:bg-bg/50">
              <input
                v-model="form.acceptTerms"
                type="checkbox"
                required
                class="mt-0.5 h-4 w-4 shrink-0 rounded accent-brand-blue"
                aria-describedby="booking-consent-hint"
              />
              <span id="booking-consent-hint" class="text-xs leading-relaxed text-ink-muted dark:text-blue-100/90">
                {{ t('booking.consentAgree') }}
                <NuxtLink :to="localePath('/terms')" target="_blank" class="font-semibold text-brand-blue underline underline-offset-2 dark:text-accent">{{ t('bkg.terms') }}</NuxtLink>
                {{ t('booking.consentAnd') }}
                <NuxtLink :to="localePath('/privacy')" target="_blank" class="font-semibold text-brand-blue underline underline-offset-2 dark:text-accent">{{ t('bkg.privacy') }}</NuxtLink>.
              </span>
            </label>

            <p class="mt-4 text-xs text-ink-muted dark:text-blue-100/75">{{ t('manage.policyShort', { hours: cancelWindowHours }) }}</p>

            <div class="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                :disabled="creating || !selectedStart || !form.acceptTerms"
                class="inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-brand-yellow px-8 text-sm font-bold text-ink shadow-sm transition hover:bg-yellow-600 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45 sm:w-auto"
                @click="createBooking"
              >
                <span>{{ creating ? t('bkg.submitting') : t('bkg.submit') }}</span>
              </button>

              <a
                v-if="waBookUrl"
                :href="waBookUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-emerald-300 bg-emerald-50 px-5 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100 dark:border-emerald-800/50 dark:bg-emerald-950/40 dark:text-emerald-300 sm:w-auto lg:hidden"
              >
                <IconWhatsApp class="h-4 w-4" aria-hidden="true" />
                <span>{{ t('booking.bookViaWhatsapp') }}</span>
              </a>
            </div>
          </section>
        </div>

        <!-- Sticky Desktop Booking Summary Sidebar -->
        <aside class="hidden lg:sticky lg:top-24 lg:block">
          <div class="overflow-hidden rounded-2xl border border-line bg-sand/50 shadow-sm dark:border-white/10 dark:bg-surface">
            <div v-if="service.coverImagePath" class="aspect-[16/10] w-full overflow-hidden bg-sand dark:bg-bg">
              <img
                :src="service.coverImagePath"
                :alt="serviceDisplayName"
                class="h-full w-full object-cover"
                loading="eager"
                decoding="async"
                width="680"
                height="425"
              />
            </div>

            <div class="p-6">
              <p class="text-[10px] font-semibold uppercase tracking-[0.18em] text-brand-blue dark:text-accent">{{ t('bkg.summary') }}</p>
              <h1 class="mt-2 font-heading text-2xl font-medium leading-tight text-ink dark:text-white">
                {{ serviceDisplayName }}
              </h1>
              <p v-if="serviceDescription" class="mt-2 text-xs leading-relaxed text-ink-muted line-clamp-3 dark:text-blue-100/80">
                {{ serviceDescription }}
              </p>

              <dl class="mt-5 space-y-3 border-t border-line pt-4 text-xs dark:border-white/10">
                <div class="flex items-center justify-between gap-3">
                  <dt class="text-ink-muted dark:text-blue-100/75">{{ t('bkg.duration') }}</dt>
                  <dd class="font-semibold tabular-nums text-ink dark:text-white">{{ service.durationMin }} {{ t('services.minutes') }}</dd>
                </div>
                <div class="flex items-center justify-between gap-3">
                  <dt class="text-ink-muted dark:text-blue-100/75">{{ t('bkg.provider') }}</dt>
                  <dd class="truncate font-semibold text-ink dark:text-white">{{ selectedStaffLabel }}</dd>
                </div>
                <div class="flex items-center justify-between gap-3">
                  <dt class="text-ink-muted dark:text-blue-100/75">{{ t('bkg.date') }}</dt>
                  <dd class="font-semibold text-ink dark:text-white">{{ formattedSelectedDate }}</dd>
                </div>
                <div class="flex items-center justify-between gap-3">
                  <dt class="text-ink-muted dark:text-blue-100/75">{{ t('bkg.time') }}</dt>
                  <dd class="font-semibold tabular-nums" :class="selectedStart ? 'text-brand-blue dark:text-accent' : 'text-ink-muted dark:text-blue-100/60'">
                    {{ selectedStart ? slotLabel(selectedStart) : t('booking.selectSlot') }}
                  </dd>
                </div>
              </dl>

              <div class="mt-5 flex items-start gap-2 border-t border-line pt-4 text-xs text-ink-muted dark:border-white/10 dark:text-blue-100/80">
                <MapPin class="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-blue dark:text-accent" aria-hidden="true" />
                <span>{{ t('booking.addressLine') }}</span>
              </div>

              <a
                v-if="waBookUrl"
                :href="waBookUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="mt-5 flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-emerald-300 bg-emerald-50 px-4 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100 dark:border-emerald-800/50 dark:bg-emerald-950/40 dark:text-emerald-300"
              >
                <IconWhatsApp class="h-4 w-4" aria-hidden="true" />
                <span>{{ t('booking.bookViaWhatsapp') }}</span>
              </a>
            </div>
          </div>
        </aside>
      </div>
    </div>
  </div>
</template>
