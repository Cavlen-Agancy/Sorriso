<script setup lang="ts">
import { Calendar, CheckCircle2, Clock, Loader2, Sparkles, X, AlertCircle } from 'lucide-vue-next'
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

const { t } = useI18n()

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
      label: AR_SERVICE_NAME_MAP[item.slug] || item.name || item.nameEn || item.slug,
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
  const formatter = new Intl.DateTimeFormat('ar-EG', {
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

const selectedDay = useState<string>('home-booking-day', () => todayInZone(DEFAULT_SALON_TIMEZONE))
const selectedPeriod = useState<'morning' | 'noon' | 'evening'>('home-booking-period', () => 'evening')
const selectedSlot = useState<string>('home-booking-slot', () => '')
const customerName = useState<string>('home-booking-name', () => '')
const customerPhone = useState<string>('home-booking-phone', () => '')
const acceptConsent = useState<boolean>('home-booking-consent', () => true)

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
        label: formatTimeInZone(s.startsAt, tz, 'ar-EG'),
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
  const inPeriod = liveSlots.value.filter((s) => {
    if (selectedPeriod.value === 'morning') return s.hour < 12
    if (selectedPeriod.value === 'noon') return s.hour >= 12 && s.hour < 17
    return s.hour >= 17
  })
  return inPeriod.length > 0 ? inPeriod : liveSlots.value.slice(0, 6)
})

function syncSlotToPeriod() {
  const first = filteredSlots.value[0]
  if (first && !filteredSlots.value.some(s => s.startsAt === selectedSlot.value)) {
    selectedSlot.value = first.startsAt
  } else if (!first) {
    selectedSlot.value = ''
  }
}

watch([selectedService, selectedDay], () => {
  bookingResult.value = null
  errorMessage.value = ''
  fetchAvailability()
})

watch(selectedPeriod, () => {
  syncSlotToPeriod()
})

onMounted(() => {
  if (hasLiveServices.value && liveSlots.value.length === 0) {
    fetchAvailability()
  }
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
          locale: 'ar',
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

function resetBooking() {
  bookingResult.value = null
  errorMessage.value = ''
}
</script>

<template>
  <div
    class="relative rounded-[2rem] bg-sorriso-navy p-5 text-sorriso-ivory shadow-[0_12px_30px_-12px_rgba(11,31,43,0.5)] sm:p-6"
  >
    <div class="mb-4 flex items-center justify-between gap-3">
      <div class="flex items-center gap-2">
        <span class="inline-flex items-center gap-1.5 rounded-full bg-sorriso-yellow/15 px-3 py-1 text-xs font-extrabold text-sorriso-yellow">
          <Sparkles class="h-3.5 w-3.5" />
          {{ $t('home.booking.badge') }}
        </span>
      </div>

      <button
        type="button"
        class="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-sorriso-ivory transition-colors hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sorriso-yellow"
        :aria-label="$t('home.nav.closeMenu')"
        @click="sheetOpen = false"
      >
        <X class="h-4 w-4" />
      </button>
    </div>

    <h2 id="home-booking-dialog-title" class="text-lg font-extrabold text-white sm:text-xl">
      {{ $t('home.booking.title') }}
    </h2>

    <!-- Success View -->
    <div v-if="bookingResult" class="mt-5 rounded-2xl border border-sorriso-yellow/30 bg-sorriso-ink/70 p-5 text-center">
      <CheckCircle2 class="mx-auto h-10 w-10 text-sorriso-yellow" />
      <h3 class="mt-3 text-lg font-extrabold text-white">
        {{ $t('home.booking.successTitle') }}
      </h3>
      <p v-if="bookingResult.mode === 'booking' && bookingResult.bookingNumber" class="mt-2 text-sm text-sorriso-mist">
        {{ $t('home.booking.successBookingRef') }}
        <span class="font-extrabold text-sorriso-yellow">{{ bookingResult.bookingNumber }}</span>
      </p>
      <p v-else class="mt-2 text-sm leading-relaxed text-sorriso-mist/90">
        {{ $t('home.booking.successFallbackNote') }}
      </p>

      <div class="mt-4 flex flex-col gap-2">
        <a
          v-if="whatsappUrl"
          :href="whatsappUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="inline-flex w-full items-center justify-center rounded-full bg-sorriso-yellow px-5 py-2.5 text-sm font-black text-sorriso-ink"
        >
          {{ $t('home.booking.whatsappButton') }}
        </a>
        <button
          type="button"
          class="inline-flex w-full items-center justify-center rounded-full border border-white/20 px-5 py-2.5 text-xs font-bold text-sorriso-ivory hover:bg-white/10"
          @click="resetBooking"
        >
          {{ $t('home.booking.bookAnother') }}
        </button>
      </div>
    </div>

    <!-- Booking Form -->
    <form v-else class="mt-4 space-y-4" @submit.prevent="handleSubmit">
      <!-- 1. Service Chips -->
      <div>
        <span class="mb-2 block text-xs font-bold text-sorriso-mist/85">
          {{ $t('home.booking.serviceLabel') }}
        </span>
        <div class="flex flex-wrap gap-1.5">
          <button
            v-for="srv in serviceOptions"
            :key="srv.slug"
            type="button"
            class="rounded-full px-3 py-1.5 text-xs font-bold transition-all duration-150"
            :class="selectedService === srv.slug
              ? 'bg-sorriso-yellow text-sorriso-ink shadow-sm'
              : 'bg-white/10 text-sorriso-ivory/90 hover:bg-white/15'"
            @click="selectedService = srv.slug"
          >
            {{ srv.label }}
          </button>
        </div>
      </div>

      <!-- 2. Next 7 Days -->
      <div>
        <span class="mb-2 flex items-center gap-1.5 text-xs font-bold text-sorriso-mist/85">
          <Calendar class="h-3.5 w-3.5 text-sorriso-yellow" />
          {{ $t('home.booking.dayLabel') }}
        </span>
        <div class="home-no-scrollbar flex gap-1.5 overflow-x-auto pb-1">
          <button
            v-for="day in dayOptions"
            :key="day.dateStr"
            type="button"
            class="shrink-0 rounded-full px-3 py-1.5 text-xs font-bold transition-all duration-150"
            :class="selectedDay === day.dateStr
              ? 'bg-sorriso-blue text-white ring-1 ring-sorriso-yellow/70'
              : 'bg-white/10 text-sorriso-ivory/85 hover:bg-white/15'"
            @click="selectedDay = day.dateStr"
          >
            {{ day.label }}
          </button>
        </div>
      </div>

      <!-- 3. Time of Day & Available Slots -->
      <div>
        <span class="mb-2 flex items-center gap-1.5 text-xs font-bold text-sorriso-mist/85">
          <Clock class="h-3.5 w-3.5 text-sorriso-yellow" />
          {{ $t('home.booking.periodLabel') }}
        </span>
        <div class="grid grid-cols-3 gap-1.5">
          <button
            v-for="p in periods"
            :key="p.id"
            type="button"
            class="rounded-full py-1.5 text-xs font-bold transition-all duration-150"
            :class="selectedPeriod === p.id
              ? 'bg-white text-sorriso-ink'
              : 'bg-white/10 text-sorriso-ivory/85 hover:bg-white/15'"
            @click="selectedPeriod = p.id"
          >
            {{ p.label }}
          </button>
        </div>

        <div v-if="slotsLoading" class="mt-2.5 flex items-center gap-2 text-xs text-sorriso-mist/80">
          <Loader2 class="h-3.5 w-3.5 animate-spin text-sorriso-yellow" />
          <span>{{ $t('home.booking.loadingSlots') }}</span>
        </div>

        <div v-else-if="hasLiveServices && filteredSlots.length > 0" class="mt-2.5">
          <span class="mb-1.5 block text-[11px] font-semibold text-sorriso-mist/75">
            {{ $t('home.booking.slotLabel') }}
          </span>
          <div class="flex flex-wrap gap-1.5">
            <button
              v-for="slot in filteredSlots.slice(0, 6)"
              :key="slot.startsAt"
              type="button"
              class="rounded-full px-3 py-1 text-xs font-bold transition-colors"
              :class="selectedSlot === slot.startsAt
                ? 'bg-sorriso-yellow text-sorriso-ink'
                : 'bg-sorriso-ink/60 text-sorriso-mist hover:bg-sorriso-ink'"
              @click="selectedSlot = slot.startsAt"
            >
              {{ slot.label }}
            </button>
          </div>
        </div>

        <p v-else-if="hasLiveServices && !slotsLoading" class="mt-2 text-[11px] leading-relaxed text-sorriso-mist/75">
          {{ $t('home.booking.noSlots') }}
        </p>
      </div>

      <!-- 4. Name & Egyptian Mobile -->
      <div class="grid gap-2.5 sm:grid-cols-2">
        <div>
          <label class="mb-1 block text-xs font-bold text-sorriso-mist/85">
            {{ $t('home.booking.nameLabel') }}
          </label>
          <input
            v-model="customerName"
            name="customerName"
            type="text"
            autocomplete="name"
            :placeholder="$t('home.booking.namePlaceholder')"
            class="w-full rounded-2xl border border-white/15 bg-sorriso-ink/70 px-3.5 py-2.5 text-sm text-white placeholder:text-sorriso-mist/45 focus:border-sorriso-yellow focus:outline-none"
          >
        </div>
        <div>
          <label class="mb-1 block text-xs font-bold text-sorriso-mist/85">
            {{ $t('home.booking.phoneLabel') }}
          </label>
          <input
            v-model="customerPhone"
            name="customerPhone"
            type="tel"
            dir="ltr"
            autocomplete="tel"
            :placeholder="$t('home.booking.phonePlaceholder')"
            class="w-full rounded-2xl border border-white/15 bg-sorriso-ink/70 px-3.5 py-2.5 text-right text-sm text-white placeholder:text-sorriso-mist/45 focus:border-sorriso-yellow focus:outline-none"
          >
        </div>
      </div>

      <label class="flex cursor-pointer items-center gap-2 text-xs text-sorriso-mist/85">
        <input
          v-model="acceptConsent"
          type="checkbox"
          class="h-4 w-4 rounded border-white/25 bg-sorriso-ink text-sorriso-yellow accent-[#fcce0c]"
        >
        <span>{{ $t('home.booking.consentLabel') }}</span>
      </label>

      <div
        v-if="errorMessage"
        role="alert"
        class="flex items-start gap-2 rounded-2xl border border-red-400/40 bg-red-950/50 px-3.5 py-2.5 text-xs text-red-100"
      >
        <AlertCircle class="mt-0.5 h-4 w-4 shrink-0 text-red-300" />
        <span>{{ errorMessage }}</span>
      </div>

      <button
        type="submit"
        :disabled="submitting"
        class="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-sorriso-yellow px-6 text-sm font-black text-sorriso-navy shadow-[0_12px_30px_-12px_rgba(11,31,43,0.5)] transition-transform duration-150 hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:opacity-60"
      >
        <Loader2 v-if="submitting" class="h-4 w-4 animate-spin" />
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
    </form>
  </div>
</template>
