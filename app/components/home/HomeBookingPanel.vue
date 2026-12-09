<script setup lang="ts">
import { Check, CheckCircle2, ChevronDown, Loader2, Sparkles, X, AlertCircle } from 'lucide-vue-next'
import { DEFAULT_SALON_TIMEZONE, addDaysToDayStr, formatTimeInZone, todayInZone } from '~/utils/format'

interface ApiService {
  id: string
  slug: string
  name: string
  nameEn?: string | null
  section?: string
  durationMin?: number
}

interface AvailabilityResponse {
  slots: { startsAt: string, available: boolean }[]
  timezone?: string
}

interface BookingResponse {
  bookingNumber: string
  startsAt: string
  status: string
}

const props = withDefaults(defineProps<{
  inSheet?: boolean
}>(), {
  inSheet: false,
})

const { t, locale } = useI18n()

// Map common English service names to friendly Egyptian Arabic labels when /api/services returns EN names
const AR_SERVICE_NAME_MAP: Record<string, string> = {
  'dental-implants': 'زراعة الأسنان',
  'orthodontics': 'تقويم الأسنان',
  'pediatric-dentistry': 'طب أسنان الأطفال',
  'teeth-whitening': 'تبييض الأسنان',
  'fillings-root-canal': 'حشو وعلاج الجذور',
  'routine-checkup': 'كشف ومتابعة دورية',
}

const { data: apiServices, error: servicesError } = await useFetch<ApiService[]>('/api/services', {
  key: 'home-services-list',
  default: () => [],
})

const defaultServices = computed(() => [
  { slug: 'dental-implants', label: t('home.booking.defaultServices.0.label'), isLive: false },
  { slug: 'orthodontics', label: t('home.booking.defaultServices.1.label'), isLive: false },
  { slug: 'pediatric-dentistry', label: t('home.booking.defaultServices.2.label'), isLive: false },
  { slug: 'teeth-whitening', label: t('home.booking.defaultServices.3.label'), isLive: false },
  { slug: 'fillings-root-canal', label: t('home.booking.defaultServices.4.label'), isLive: false },
  { slug: 'routine-checkup', label: t('home.booking.defaultServices.5.label'), isLive: false },
])

const serviceOptions = computed(() => {
  if (!servicesError.value && apiServices.value && apiServices.value.length > 0) {
    return apiServices.value.slice(0, 6).map(item => ({
      slug: item.slug,
      label: (locale.value === 'ar' ? (AR_SERVICE_NAME_MAP[item.slug] || item.name) : (item.nameEn || item.name)) || item.slug,
      isLive: true,
    }))
  }
  return defaultServices.value
})

const hasLiveServices = computed(() => serviceOptions.value.some(s => s.isLive))

// Shared state across desktop hero card and mobile bottom sheet
const selectedService = useState<string>('home-booking-service', () => '')
const externalServiceSlug = inject<Ref<string | null>>('homeSelectedServiceSlug', ref(null))
const sheetOpen = inject<Ref<boolean>>('homeBookingSheetOpen', ref(false))

watch(serviceOptions, (list) => {
  if (list.length > 0 && !list.some(s => s.slug === selectedService.value)) {
    selectedService.value = list[0]!.slug
  }
}, { immediate: true })

watch(externalServiceSlug, (slug) => {
  if (!slug) return
  const match = serviceOptions.value.find(s => s.slug === slug)
  selectedService.value = match ? match.slug : (serviceOptions.value[0]?.slug || slug)
})

const dayOptions = computed(() => {
  const baseDay = todayInZone(DEFAULT_SALON_TIMEZONE)
  const formatter = new Intl.DateTimeFormat(locale.value === 'ar' ? 'ar-EG' : 'en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    timeZone: DEFAULT_SALON_TIMEZONE,
  })
  return Array.from({ length: 7 }, (_, i) => {
    const dateStr = addDaysToDayStr(baseDay, i)
    const label = i === 0
      ? t('home.booking.today')
      : i === 1
        ? t('home.booking.tomorrow')
        : formatter.format(new Date(`${dateStr}T12:00:00Z`))
    return { dateStr, label }
  })
})

const selectedDay = useState<string>('home-booking-day', () => '')
const selectedPeriod = useState<'morning' | 'noon' | 'evening' | ''>('home-booking-period', () => '')
const selectedSlot = useState<string>('home-booking-slot', () => '')
const customerName = useState<string>('home-booking-name', () => '')
const customerPhone = useState<string>('home-booking-phone', () => '')
const customerNote = useState<string>('home-booking-note', () => '')
const acceptConsent = useState<boolean>('home-booking-consent', () => false)

const nearestPicked = ref(false)
const slotsLoading = ref(false)
const liveSlots = ref<{ startsAt: string, hour: number, label: string }[]>([])
const availabilityTimezone = ref(DEFAULT_SALON_TIMEZONE)

const submitting = ref(false)
const errorMessage = ref('')
const bookingResult = ref<{
  mode: 'booking' | 'contact'
  bookingNumber?: string
  startsAt?: string
  serviceLabel: string
} | null>(null)

function getHourInTimezone(iso: string, tz: string): number {
  const parts = new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit',
    hour12: false,
    timeZone: tz,
  }).formatToParts(new Date(iso))
  const hourStr = parts.find(p => p.type === 'hour')?.value || '12'
  return Number.parseInt(hourStr, 10)
}

async function fetchAvailability() {
  const currentService = serviceOptions.value.find(s => s.slug === selectedService.value)
  if (!currentService?.isLive || !selectedDay.value) {
    liveSlots.value = []
    selectedSlot.value = ''
    return
  }
  slotsLoading.value = true
  try {
    const res = await $fetch<AvailabilityResponse>('/api/availability', {
      query: {
        service: selectedService.value,
        date: selectedDay.value,
        staff: 'any',
      },
    })
    const tz = res.timezone || DEFAULT_SALON_TIMEZONE
    availabilityTimezone.value = tz
    liveSlots.value = (res.slots || [])
      .filter(s => s.available)
      .map(s => ({
        startsAt: s.startsAt,
        hour: getHourInTimezone(s.startsAt, tz),
        label: formatTimeInZone(s.startsAt, tz, locale.value === 'ar' ? 'ar-EG' : 'en-GB'),
      }))
    syncSlotToPeriod()
  } catch {
    liveSlots.value = []
    selectedSlot.value = ''
  } finally {
    slotsLoading.value = false
  }
}

const filteredSlots = computed(() => {
  if (!selectedPeriod.value) return liveSlots.value
  const inPeriod = liveSlots.value.filter((s) => {
    if (selectedPeriod.value === 'morning') return s.hour < 12
    if (selectedPeriod.value === 'noon') return s.hour >= 12 && s.hour < 17
    return s.hour >= 17
  })
  return inPeriod.length > 0 ? inPeriod : liveSlots.value.slice(0, 6)
})

function syncSlotToPeriod() {
  if (!filteredSlots.value.some(s => s.startsAt === selectedSlot.value)) {
    selectedSlot.value = ''
  }
}

async function pickNearest() {
  nearestPicked.value = true
  if (!selectedDay.value) selectedDay.value = todayInZone(DEFAULT_SALON_TIMEZONE)
  await fetchAvailability()
  const first = liveSlots.value[0]
  if (!first) return
  selectedPeriod.value = first.hour < 12 ? 'morning' : first.hour < 17 ? 'noon' : 'evening'
  selectedSlot.value = first.startsAt
}

watch([selectedService, selectedDay], () => {
  bookingResult.value = null
  errorMessage.value = ''
  fetchAvailability()
})

watch(selectedPeriod, () => {
  syncSlotToPeriod()
})

const serviceList = ref<HTMLElement | null>(null)
const serviceListScrollable = ref(false)
const serviceListAtEnd = ref(false)

function updateServiceListScroll() {
  const el = serviceList.value
  if (!el) return
  serviceListScrollable.value = el.scrollHeight - el.clientHeight > 4
  serviceListAtEnd.value = el.scrollTop + el.clientHeight >= el.scrollHeight - 6
}

onMounted(() => {
  if (hasLiveServices.value && liveSlots.value.length === 0) {
    fetchAvailability()
  }
  updateServiceListScroll()
  window.addEventListener('resize', updateServiceListScroll)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', updateServiceListScroll)
})

watch(serviceOptions, () => {
  nextTick(updateServiceListScroll)
})

const periods = computed(() => [
  { id: 'morning' as const, label: t('home.booking.periods.morning') },
  { id: 'noon' as const, label: t('home.booking.periods.noon') },
  { id: 'evening' as const, label: t('home.booking.periods.evening') },
])

function isValidEgyptianPhone(raw: string): boolean {
  const clean = raw.replace(/[\s\-()]/g, '')
  return /^(\+?20)?0?1[0125][0-9]{8}$/.test(clean) || /^\+?[0-9][0-9\s\-/]{5,19}$/.test(raw.trim())
}

const dayCards = computed(() => {
  const baseDay = todayInZone(DEFAULT_SALON_TIMEZONE)
  const weekdayFmt = new Intl.DateTimeFormat(locale.value === 'ar' ? 'ar-EG' : 'en-GB', { weekday: 'short', timeZone: DEFAULT_SALON_TIMEZONE })
  return Array.from({ length: 7 }, (_, i) => {
    const dateStr = addDaysToDayStr(baseDay, i)
    const date = new Date(`${dateStr}T12:00:00Z`)
    return {
      dateStr,
      top: i === 0 ? t('home.booking.today') : i === 1 ? t('home.booking.tomorrow') : weekdayFmt.format(date),
      bottom: new Intl.NumberFormat(locale.value === 'ar' ? 'ar-EG' : 'en-GB').format(Number(dateStr.slice(-2))),
    }
  })
})

const monthLabel = computed(() => {
  const baseDay = todayInZone(DEFAULT_SALON_TIMEZONE)
  return new Intl.DateTimeFormat(locale.value === 'ar' ? 'ar-EG' : 'en-GB', { month: 'long', year: 'numeric', timeZone: DEFAULT_SALON_TIMEZONE })
    .format(new Date(`${baseDay}T12:00:00Z`))
})

const phoneTouched = ref(false)
const phoneValid = computed(() => isValidEgyptianPhone(customerPhone.value.trim()))

const canUseDirectBooking = computed(() => hasLiveServices.value && filteredSlots.value.length > 0)

const activeServiceLabel = computed(() => {
  return serviceOptions.value.find(s => s.slug === selectedService.value)?.label || selectedService.value
})

const whatsappUrl = computed(() => {
  if (!CLINIC.whatsapp || !bookingResult.value) return ''
  const num = CLINIC.whatsapp.replace(/[^0-9]/g, '')
  const msg = encodeURIComponent(
    `مرحباً عيادات سوريسو، أرغب في متابعة حجزي لخدمة (${bookingResult.value.serviceLabel}) باسم ${customerName.value.trim()}`,
  )
  return `https://wa.me/${num}?text=${msg}`
})

async function handleSubmit() {
  errorMessage.value = ''
  const trimmedName = customerName.value.trim()
  const trimmedPhone = customerPhone.value.trim()

  if (trimmedName.length < 2) {
    errorMessage.value = t('home.booking.errors.nameRequired')
    return
  }
  if (!isValidEgyptianPhone(trimmedPhone)) {
    errorMessage.value = t('home.booking.errors.phoneInvalid')
    return
  }
  if (!acceptConsent.value) {
    errorMessage.value = t('home.booking.errors.consentRequired')
    return
  }

  submitting.value = true
  try {
    if (canUseDirectBooking.value) {
      if (!selectedSlot.value) {
        errorMessage.value = t('home.booking.errors.slotRequired')
        submitting.value = false
        return
      }
      const res = await $fetch<BookingResponse>('/api/bookings', {
        method: 'POST',
        body: {
          serviceSlug: selectedService.value,
          customerName: trimmedName,
          customerPhone: trimmedPhone,
          startsAt: selectedSlot.value,
          locale: locale.value,
          note: customerNote.value.trim() || undefined,
          acceptTerms: true,
          acceptPrivacy: true,
          whatsappReminder: true,
          idempotencyKey: crypto.randomUUID(),
        },
      })
      bookingResult.value = {
        mode: 'booking',
        bookingNumber: res.bookingNumber,
        startsAt: res.startsAt,
        serviceLabel: activeServiceLabel.value,
      }
    } else {
      // Fallback to /api/contact only when /api/services or /api/availability has no live slots
      const dayLabel = dayOptions.value.find(d => d.dateStr === selectedDay.value)?.label || selectedDay.value
      const periodLabel = periods.value.find(p => p.id === selectedPeriod.value)?.label || selectedPeriod.value
      await $fetch('/api/contact', {
        method: 'POST',
        body: {
          name: trimmedName,
          phone: trimmedPhone,
          message: `طلب حجز من الصفحة الرئيسية — الخدمة: ${activeServiceLabel.value} | اليوم: ${dayLabel} (${selectedDay.value}) | الفترة: ${periodLabel}`,
        },
      })
      bookingResult.value = {
        mode: 'contact',
        serviceLabel: activeServiceLabel.value,
      }
    }
  } catch (err: any) {
    errorMessage.value = err?.data?.statusMessage || err?.data?.message || t('home.booking.errors.generic')
  } finally {
    submitting.value = false
  }
}

const activeServiceDuration = computed(() => {
  return serviceOptions.value.find(s => s.slug === selectedService.value)?.durationMin ?? 0
})

const successWhenLabel = computed(() => {
  const iso = bookingResult.value?.startsAt
  if (iso) {
    try {
      return new Intl.DateTimeFormat(locale.value === 'ar' ? 'ar-EG' : 'en-GB', {
        weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit',
        timeZone: availabilityTimezone.value,
      }).format(new Date(iso))
    } catch { /* fall through */ }
  }
  const day = dayCards.value.find(d => d.dateStr === selectedDay.value)
  const slot = liveSlots.value.find(s => s.startsAt === selectedSlot.value)
  return [day?.top, day?.bottom, slot?.label].filter(Boolean).join(' · ')
})

function saveIcs() {
  if (typeof window === 'undefined' || !bookingResult.value?.startsAt) return
  const start = new Date(bookingResult.value.startsAt)
  const end = new Date(start.getTime() + (activeServiceDuration.value || 30) * 60000)
  const stamp = (d: Date) => `${d.toISOString().replace(/[-:]/g, '').split('.')[0]}Z`
  const ics = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Sorriso Clinics//Booking//AR', 'BEGIN:VEVENT',
    `UID:${bookingResult.value?.bookingNumber || Date.now()}@sorrisoclinics`,
    `DTSTAMP:${stamp(new Date())}`, `DTSTART:${stamp(start)}`, `DTEND:${stamp(end)}`,
    `SUMMARY:${bookingResult.value?.serviceLabel || 'Sorriso'} - Sorriso Clinics`,
    'END:VEVENT', 'END:VCALENDAR',
  ].join('\r\n')
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `sorriso-${bookingResult.value?.bookingNumber || 'appointment'}.ics`
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}

function resetBooking() {
  bookingResult.value = null
  errorMessage.value = ''
}
</script>

<template>
  <div class="flex h-full min-h-0 flex-1 flex-col bg-paper text-ink sm:h-auto sm:rounded-[28px]">
    <!-- Header -->
    <div class="flex items-start justify-between gap-4 border-b border-line px-5 pb-4 pt-5 sm:px-7">
      <div class="min-w-0">
        <span class="inline-flex items-center gap-1.5 rounded-full bg-sorriso-yellow/25 px-3 py-1.5 text-[13px] font-bold leading-none text-ink">
          <Sparkles class="h-3.5 w-3.5 text-brand-blue" aria-hidden="true" />
          {{ $t('home.booking.badge') }}
        </span>
        <h2 id="home-booking-dialog-title" class="mt-2.5 text-xl font-black leading-snug text-ink sm:text-2xl">
          {{ $t('home.booking.title') }}
        </h2>
      </div>

      <button
        type="button"
        class="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line text-ink transition-colors hover:border-ink/25 hover:bg-sand focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
        :aria-label="$t('home.nav.closeMenu')"
        @click="sheetOpen = false"
      >
        <X class="h-4 w-4" aria-hidden="true" />
      </button>
    </div>

    <!-- Success view -->
    <div v-if="bookingResult" class="flex-1 overflow-y-auto px-5 py-6 sm:px-7">
      <div class="rounded-3xl border border-line bg-sand/50 p-6 text-center">
        <span class="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-sorriso-yellow">
          <CheckCircle2 class="h-7 w-7 text-ink" aria-hidden="true" />
        </span>
        <h3 class="mt-4 text-lg font-black text-ink">
          {{ $t('home.booking.successTitle') }}
        </h3>
        <p v-if="bookingResult.mode === 'booking' && bookingResult.bookingNumber" class="mt-2 text-sm text-ink/60">
          {{ $t('home.booking.successBookingRef') }}
          <span class="font-black text-ink">{{ bookingResult.bookingNumber }}</span>
        </p>
        <p v-else class="mt-2 text-sm leading-relaxed text-ink/60">
          {{ $t('home.booking.successFallbackNote') }}
        </p>

        <dl v-if="bookingResult.mode === 'booking'" class="mt-5 space-y-2 rounded-2xl border border-line bg-paper px-4 py-3.5 text-start">
          <div class="flex items-start justify-between gap-3">
            <dt class="shrink-0 text-[12px] font-bold text-ink/50">{{ $t('home.booking.successService') }}</dt>
            <dd class="text-[13px] font-bold text-ink">{{ bookingResult.serviceLabel }}</dd>
          </div>
          <div v-if="successWhenLabel" class="flex items-start justify-between gap-3">
            <dt class="shrink-0 text-[12px] font-bold text-ink/50">{{ $t('home.booking.successWhen') }}</dt>
            <dd class="text-[13px] font-bold text-ink">{{ successWhenLabel }}</dd>
          </div>
        </dl>

        <p v-if="bookingResult.mode === 'booking'" class="mt-4 text-[13px] font-semibold leading-relaxed text-ink/60">
          {{ $t('home.booking.successNote') }}
        </p>

        <div class="mt-6 flex flex-col gap-2.5">
          <button
            v-if="bookingResult.mode === 'booking' && bookingResult.startsAt"
            type="button"
            class="inline-flex h-12 w-full items-center justify-center rounded-full bg-sorriso-yellow px-5 text-sm font-black text-ink transition hover:-translate-y-0.5 hover:shadow-lg"
            @click="saveIcs"
          >
            {{ $t('home.booking.saveIcs') }}
          </button>
          <a
            v-if="whatsappUrl"
            :href="whatsappUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex h-12 w-full items-center justify-center rounded-full bg-sorriso-yellow px-5 text-sm font-black text-ink transition hover:-translate-y-0.5 hover:shadow-lg"
          >
            {{ $t('home.booking.whatsappButton') }}
          </a>
          <button
            type="button"
            class="inline-flex h-12 w-full items-center justify-center rounded-full border border-line px-5 text-sm font-bold text-ink transition hover:border-ink/25 hover:bg-sand"
            @click="resetBooking"
          >
            {{ $t('home.booking.bookAnother') }}
          </button>
        </div>
      </div>
    </div>

    <!-- Booking form -->
    <form v-else class="flex min-h-0 flex-1 flex-col" @submit.prevent="handleSubmit">
      <div class="min-h-0 flex-1 overflow-y-auto px-5 py-6 sm:px-7">
        <div class="space-y-8 lg:grid lg:grid-cols-2 lg:items-start lg:gap-x-12 lg:space-y-0">
          <div class="space-y-8">
          <!-- 1 · Service -->
          <section>
            <header class="flex items-center gap-2.5">
              <span class="flex h-6 w-6 items-center justify-center rounded-full bg-ink text-[11px] font-black text-paper">١</span>
              <h3 class="text-[15px] font-extrabold text-ink">{{ $t('home.booking.sectionService') }}</h3>
            </header>
            <div class="relative mt-3">
            <div
              ref="serviceList"
              class="home-no-scrollbar grid max-h-[196px] gap-2 overflow-y-auto pe-1 sm:max-h-none sm:grid-cols-2 sm:overflow-visible sm:pe-0"
              @scroll="updateServiceListScroll"
            >
              <button
                v-for="srv in serviceOptions"
                :key="srv.slug"
                type="button"
                class="flex items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 text-start text-[14px] font-bold transition-all duration-200"
                :class="selectedService === srv.slug
                  ? 'border-ink bg-ink text-paper shadow-[0_12px_24px_-18px_rgba(15,35,48,0.8)]'
                  : 'border-line bg-paper text-ink hover:-translate-y-0.5 hover:border-ink/25 hover:bg-sand/40'"
                @click="selectedService = srv.slug"
              >
                <span class="min-w-0 flex-1 leading-snug">{{ srv.label }}</span>
                <Check v-if="selectedService === srv.slug" class="h-4 w-4 shrink-0 text-sorriso-yellow" aria-hidden="true" />
              </button>
            </div>
            <div
              v-show="serviceListScrollable && !serviceListAtEnd"
              class="pointer-events-none absolute inset-x-0 bottom-0 flex h-14 items-end justify-center bg-gradient-to-t from-paper via-paper/80 to-transparent pb-0.5 sm:hidden"
            >
              <span class="flex h-6 w-6 items-center justify-center rounded-full border border-line bg-paper text-ink shadow-sm">
                <ChevronDown class="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </div>
            </div>
          </section>

          <!-- 2 · Day -->
          <section>
            <header class="flex items-center gap-2.5">
              <span class="flex h-6 w-6 items-center justify-center rounded-full bg-ink text-[11px] font-black text-paper">٢</span>
              <h3 class="text-[15px] font-extrabold text-ink">{{ $t('home.booking.sectionDay') }} <span class="text-[12px] font-bold text-muted">· {{ monthLabel }}</span></h3>
            </header>
            <button
              type="button"
              class="mt-3 flex w-full items-center justify-between gap-3 rounded-2xl border border-dashed px-4 py-3 text-start transition-all duration-200"
              :class="nearestPicked
                ? 'border-ink bg-ink text-paper'
                : 'border-ink/25 bg-sand/40 text-ink hover:border-ink/40 hover:bg-sand'"
              @click="pickNearest"
            >
              <span class="min-w-0">
                <span class="block text-[14px] font-black leading-tight">{{ $t('home.booking.nearest') }}</span>
                <span class="mt-0.5 block text-[12px] font-semibold opacity-60">{{ $t('home.booking.nearestHint') }}</span>
              </span>
              <Check v-if="nearestPicked" class="h-4 w-4 shrink-0 text-sorriso-yellow" aria-hidden="true" />
              <Sparkles v-else class="h-4 w-4 shrink-0 opacity-40" aria-hidden="true" />
            </button>
            <div class="mt-2.5 grid grid-cols-4 gap-2 sm:grid-cols-7">
              <button
                v-for="day in dayCards"
                :key="day.dateStr"
                type="button"
                class="flex h-16 flex-col items-center justify-center gap-1 rounded-2xl border px-1 transition-all duration-200"
                :class="selectedDay === day.dateStr
                  ? 'border-ink bg-ink text-paper shadow-[0_12px_24px_-18px_rgba(15,35,48,0.8)]'
                  : 'border-line bg-paper text-ink hover:-translate-y-0.5 hover:border-ink/25 hover:bg-sand/40'"
                @click="selectedDay = day.dateStr; nearestPicked = false"
              >
                <span class="whitespace-nowrap text-[11px] font-bold opacity-70">{{ day.top }}</span>
                <span class="whitespace-nowrap text-[14px] font-black leading-none">{{ day.bottom }}</span>
              </button>
            </div>
          </section>

          </div>
          <div class="space-y-8">
          <!-- 3 · Period -->
          <section>
            <header class="flex items-center gap-2.5">
              <span class="flex h-6 w-6 items-center justify-center rounded-full bg-ink text-[11px] font-black text-paper">٣</span>
              <h3 class="text-[15px] font-extrabold text-ink">{{ $t('home.booking.sectionPeriod') }}</h3>
            </header>
            <div class="mt-3 grid grid-cols-3 gap-1.5 rounded-2xl bg-sand p-1.5">
              <button
                v-for="p in periods"
                :key="p.id"
                type="button"
                class="h-11 rounded-xl text-[14px] font-bold transition-all duration-200"
                :class="selectedPeriod === p.id
                  ? 'bg-paper text-ink shadow-[0_8px_18px_-14px_rgba(15,35,48,0.7)]'
                  : 'text-ink/55 hover:text-ink'"
                @click="selectedPeriod = p.id; nearestPicked = false"
              >
                {{ p.label }}
              </button>
            </div>
          </section>

          <!-- 4 · Time -->
          <section>
            <header class="flex items-center gap-2.5">
              <span class="flex h-6 w-6 items-center justify-center rounded-full bg-ink text-[11px] font-black text-paper">٤</span>
              <h3 class="text-[15px] font-extrabold text-ink">{{ $t('home.booking.sectionSlot') }}</h3>
            </header>

            <div v-if="!selectedDay" class="mt-3 rounded-2xl border border-dashed border-line bg-sand/30 px-4 py-3.5 text-[13px] font-semibold text-ink/60">
              {{ $t('home.booking.pickDayFirst') }}
            </div>

            <div v-else-if="slotsLoading" class="mt-3 flex items-center gap-2 rounded-2xl border border-line bg-sand/40 px-4 py-3.5 text-[14px] text-ink/60">
              <Loader2 class="h-4 w-4 animate-spin text-brand-blue" aria-hidden="true" />
              <span>{{ $t('home.booking.loadingSlots') }}</span>
            </div>

            <div v-else-if="hasLiveServices && filteredSlots.length > 0" class="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
              <button
                v-for="slot in filteredSlots.slice(0, 12)"
                :key="slot.startsAt"
                type="button"
                class="h-11 rounded-xl border text-[14px] font-bold tabular-nums transition-all duration-200"
                :class="selectedSlot === slot.startsAt
                  ? 'border-transparent bg-sorriso-yellow text-ink shadow-[0_10px_20px_-16px_rgba(252,206,12,0.9)]'
                  : 'border-line bg-paper text-ink hover:-translate-y-0.5 hover:border-ink/25'"
                @click="selectedSlot = slot.startsAt; nearestPicked = false"
              >
                {{ slot.label }}
              </button>
            </div>

            <p v-else-if="hasLiveServices && !slotsLoading" class="mt-3 rounded-2xl border border-line bg-sand/40 px-4 py-3.5 text-[14px] leading-relaxed text-ink/60">
              {{ $t('home.booking.noSlots') }}
            </p>
          </section>

          <!-- 5 · Details -->
          <section>
            <header class="flex items-center gap-2.5">
              <span class="flex h-6 w-6 items-center justify-center rounded-full bg-ink text-[11px] font-black text-paper">٥</span>
              <h3 class="text-[15px] font-extrabold text-ink">{{ $t('home.booking.sectionDetails') }}</h3>
            </header>

            <div class="mt-3 space-y-4">
              <div>
                <label for="home-booking-name" class="mb-1.5 block text-[13px] font-bold text-ink/70">
                  {{ $t('home.booking.nameLabel') }}
                </label>
                <input
                  id="home-booking-name"
                  v-model="customerName"
                  name="customerName"
                  type="text"
                  autocomplete="name"
                  :placeholder="$t('home.booking.namePlaceholder')"
                  class="h-12 w-full rounded-xl border border-line bg-paper px-4 text-[15px] text-ink transition-colors placeholder:text-ink/35 focus:border-brand-blue focus:outline-none focus:ring-4 focus:ring-brand-blue/10"
                >
              </div>

              <div>
                <label for="home-booking-phone" class="mb-1.5 block text-[13px] font-bold text-ink/70">
                  {{ $t('home.booking.phoneLabel') }}
                </label>
                <div class="flex" dir="ltr">
                  <span class="flex h-12 items-center rounded-s-xl border border-e-0 border-line bg-sand px-3.5 text-[14px] font-black text-ink/70">+20</span>
                  <input
                    id="home-booking-phone"
                    v-model="customerPhone"
                    name="customerPhone"
                    type="tel"
                    inputmode="tel"
                    autocomplete="tel"
                    :placeholder="$t('home.booking.phonePlaceholder')"
                    class="h-12 w-full rounded-e-xl border border-line bg-paper px-4 text-[15px] tabular-nums text-ink transition-colors placeholder:text-ink/35 focus:border-brand-blue focus:outline-none focus:ring-4 focus:ring-brand-blue/10"
                    @blur="phoneTouched = true"
                  >
                </div>
                <p
                  v-if="phoneTouched && customerPhone.trim() && !phoneValid"
                  class="mt-1.5 text-[13px] font-semibold text-red-600"
                >
                  {{ $t('home.booking.errors.phoneInvalid') }}
                </p>
              </div>

              <div>
                <label for="home-booking-note" class="mb-1.5 block text-[13px] font-bold text-ink/70">
                  {{ $t('home.booking.noteLabel') }}
                </label>
                <textarea
                  id="home-booking-note"
                  v-model="customerNote"
                  name="customerNote"
                  rows="2"
                  maxlength="1000"
                  :placeholder="$t('home.booking.notePlaceholder')"
                  class="w-full resize-none rounded-xl border border-line bg-paper px-4 py-3 text-[15px] leading-relaxed text-ink transition-colors placeholder:text-ink/35 focus:border-brand-blue focus:outline-none focus:ring-4 focus:ring-brand-blue/10"
                />
              </div>

              <label class="flex cursor-pointer items-start gap-2.5 text-[13px] leading-relaxed text-ink/65">
                <input
                  v-model="acceptConsent"
                  type="checkbox"
                  class="mt-0.5 h-4 w-4 shrink-0 rounded border-line accent-[#fcce0c]"
                >
                <span>
                  {{ $t('home.booking.consentPrefix') }}<NuxtLink
                    to="/terms"
                    target="_blank"
                    class="font-bold text-brand-blue underline underline-offset-2 hover:text-ink"
                  >{{ $t('home.booking.consentTerms') }}</NuxtLink>{{ $t('home.booking.consentAnd') }}<NuxtLink
                    to="/privacy"
                    target="_blank"
                    class="font-bold text-brand-blue underline underline-offset-2 hover:text-ink"
                  >{{ $t('home.booking.consentPrivacy') }}</NuxtLink>
                </span>
              </label>
            </div>
          </section>
          </div>
        </div>
      </div>

      <!-- Sticky footer -->
      <div class="shrink-0 border-t border-line bg-paper px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4 sm:px-7">
        <div v-if="selectedService" class="mb-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] font-semibold text-ink/55">
          <span v-if="activeServiceDuration">{{ $t('home.booking.summaryDuration', { n: activeServiceDuration }) }}</span>
          <span v-if="activeServiceDuration" aria-hidden="true">·</span>
          <span>{{ $t('home.booking.summaryCancel') }}</span>
        </div>
        <div
          v-if="errorMessage"
          role="alert"
          class="mb-3 flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-[13px] text-red-700"
        >
          <AlertCircle class="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{{ errorMessage }}</span>
        </div>

        <button
          type="submit"
          :disabled="submitting"
          class="inline-flex h-14 w-full items-center justify-center gap-2 rounded-full bg-sorriso-yellow px-6 text-[15px] font-black text-ink shadow-[0_18px_34px_-20px_rgba(15,35,48,0.7)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_22px_40px_-20px_rgba(15,35,48,0.75)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue disabled:translate-y-0 disabled:opacity-60"
        >
          <Loader2 v-if="submitting" class="h-4 w-4 animate-spin" aria-hidden="true" />
          <span>
            {{
              submitting
                ? $t('home.booking.submitLoading')
                : canUseDirectBooking
                  ? $t('home.booking.submitIdle')
                  : $t('home.booking.submitFallback')
            }}
          </span>
        </button>
      </div>
    </form>
  </div>
</template>
