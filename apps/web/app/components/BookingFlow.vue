<script setup lang="ts">
const props = defineProps<{ initialSlug?: string }>()

interface ServiceDto {
  id: string
  slug: string
  nameAr: string
  nameEn: string
  descriptionAr: string | null
  descriptionEn: string | null
  durationMinutes: number
  price: number | null
}

interface SlotDto {
  startAt: string
  endAt: string
}

interface DayDto {
  date: string
  isOpen: boolean
  availableCount: number
}

const { t, locale } = useI18n()
const api = useApi()
const localePath = useLocalePath()

const services = ref<ServiceDto[]>([])
const servicesLoading = ref(true)
const selectedServiceId = ref<string>('')
const selectedDate = ref<string>('')
const selectedSlot = ref<string>('')
const monthDays = ref<DayDto[]>([])
const viewMonth = ref<string>(new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit' }).format(new Date()))
const monthLoading = ref(false)
const slots = ref<SlotDto[]>([])
const slotsLoading = ref(false)
const dayClosed = ref(false)
const submitting = ref(false)
const errorMessage = ref('')
const result = ref<{ reference: string; startsAt: string; serviceNameAr: string; serviceNameEn: string; durationMinutes: number } | null>(null)
const form = reactive({ fullName: '', phone: '', email: '', notes: '', marketingConsent: false })
const fieldErrors = reactive<{ fullName?: string; phone?: string; email?: string; service?: string; day?: string; time?: string }>({})
const formEl = ref<HTMLFormElement | null>(null)

const clinicTz = 'Africa/Cairo'

/** Booking figures, days and times print in Latin digits in both languages. */
const numLocale = computed(() => (locale.value === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB'))
const digits = computed(() => new Intl.NumberFormat(numLocale.value))
function num(value: number): string {
  return digits.value.format(value)
}

/** Years are never grouped: ٢٠٢٦, not ٢٬٠٢٦. */
function yearNum(value: number): string {
  return new Intl.NumberFormat(numLocale.value, { useGrouping: false }).format(value)
}

const selectedService = computed(() => services.value.find((s) => s.id === selectedServiceId.value) || null)

function serviceName(service: ServiceDto | null): string {
  if (!service) return ''
  return locale.value === 'ar' ? service.nameAr : service.nameEn
}

function serviceDescription(service: ServiceDto): string {
  return (locale.value === 'ar' ? service.descriptionAr : service.descriptionEn) || ''
}

function formatTime(iso: string): string {
  return new Intl.DateTimeFormat(numLocale.value, {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZone: clinicTz,
  }).format(new Date(iso))
}

function formatDate(iso: string): string {
  return new Intl.DateTimeFormat(numLocale.value, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: clinicTz,
  }).format(new Date(iso))
}

function formatDateTime(iso: string): string {
  return `${formatDate(iso)} · ${formatTime(iso)}`
}

function todayIso(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: clinicTz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date())
}

function addDaysIso(iso: string, days: number): string {
  const date = new Date(`${iso}T12:00:00Z`)
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}

const WEEKDAYS: Record<string, string[]> = {
  ar: ['ح', 'ن', 'ث', 'ر', 'خ', 'ج', 'س'],
  en: ['S', 'M', 'T', 'W', 'T', 'F', 'S'],
}
const weekdayHeads = computed(() => WEEKDAYS[locale.value] ?? WEEKDAYS.en)

interface CalCell { date: string; inMonth: boolean; isOpen: boolean; count: number; isToday: boolean; isPast: boolean }

/** The visible month as a six-week grid, so the height never jumps between months. */
const calendarCells = computed<CalCell[]>(() => {
  const [year, month] = viewMonth.value.split('-').map(Number)
  const first = new Date(Date.UTC(year as number, (month as number) - 1, 1, 12))
  const offset = first.getUTCDay()
  const today = todayIso()
  const byDate = new Map(monthDays.value.map((d) => [d.date, d]))
  const cells: CalCell[] = []
  for (let index = 0; index < 42; index += 1) {
    const date = new Date(first)
    date.setUTCDate(date.getUTCDate() + index - offset)
    const iso = date.toISOString().slice(0, 10)
    const info = byDate.get(iso)
    cells.push({
      date: iso,
      inMonth: iso.slice(0, 7) === viewMonth.value,
      isOpen: info?.isOpen ?? false,
      count: info?.availableCount ?? 0,
      isToday: iso === today,
      isPast: iso < today,
    })
  }
  return cells
})

const monthName = computed(() => {
  const [year, month] = viewMonth.value.split('-').map(Number)
  return new Intl.DateTimeFormat(locale.value === 'ar' ? 'ar-EG' : 'en-GB', {
    month: 'long',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(year as number, (month as number) - 1, 1, 12)))
})

const canGoPrev = computed(() => viewMonth.value > todayIso().slice(0, 7))
const canGoNext = computed(() => viewMonth.value < addDaysIso(todayIso(), 90).slice(0, 7))

function shiftMonth(direction: number) {
  const [year, month] = viewMonth.value.split('-').map(Number)
  const next = new Date(Date.UTC(year as number, (month as number) - 1 + direction, 1, 12))
  viewMonth.value = next.toISOString().slice(0, 7)
  loadMonth()
}

function dayNumber(iso: string) {
  return new Intl.DateTimeFormat(numLocale.value, { day: 'numeric', timeZone: clinicTz }).format(new Date(`${iso}T12:00:00Z`))
}

async function loadServices() {
  servicesLoading.value = true
  try {
    const data = await api.get<{ services: ServiceDto[] }>('/public/services')
    services.value = data.services
    if (props.initialSlug) {
      const match = data.services.find((s) => s.slug === props.initialSlug)
      if (match) {
        selectedServiceId.value = match.id
        await loadMonth()
      }
    }
  } finally {
    servicesLoading.value = false
  }
}

async function loadMonth() {
  if (!selectedServiceId.value) return
  monthLoading.value = true
  try {
    const data = await api.get<{ days: DayDto[] }>('/public/availability/month', {
      serviceId: selectedServiceId.value,
      month: viewMonth.value,
    })
    monthDays.value = data.days
  } finally {
    monthLoading.value = false
  }
}

async function loadSlots(date: string) {
  slotsLoading.value = true
  selectedSlot.value = ''
  try {
    const data = await api.get<{ isOpen: boolean; slots: SlotDto[] }>('/public/availability', {
      serviceId: selectedServiceId.value,
      date,
    })
    slots.value = data.slots
    dayClosed.value = !data.isOpen
  } finally {
    slotsLoading.value = false
  }
}

async function onServiceChange() {
  clearError('service')
  selectedDate.value = ''
  selectedSlot.value = ''
  slots.value = []
  viewMonth.value = todayIso().slice(0, 7)
  await loadMonth()
}

async function chooseDay(day: { date: string; count: number }) {
  if (day.count === 0) return
  clearError('day')
  selectedDate.value = day.date
  await loadSlots(day.date)
}

function chooseSlot(slot: SlotDto) {
  selectedSlot.value = slot.startAt
  errorMessage.value = ''
  clearError('time')
}

type FieldKey = 'fullName' | 'phone' | 'email' | 'service' | 'day' | 'time'

/** Every field carries its own message, so the visitor knows exactly what to fix. */
function clearError(key: FieldKey) {
  if (fieldErrors[key]) fieldErrors[key] = undefined
}

function validate(): boolean {
  const name = form.fullName.trim()
  fieldErrors.fullName = name.length < 2 ? t('book.err_name') : undefined

  const phoneDigits = form.phone.replace(/[^\d]/g, '')
  const phoneOk = phoneDigits.startsWith('01')
    ? phoneDigits.length === 11
    : phoneDigits.length >= 8 && phoneDigits.length <= 15
  fieldErrors.phone = phoneOk ? undefined : t('book.err_phone')

  const email = form.email.trim()
  fieldErrors.email = !email || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) ? undefined : t('book.err_email')

  fieldErrors.service = selectedServiceId.value ? undefined : t('book.err_service')
  fieldErrors.day = selectedDate.value ? undefined : t('book.err_day')
  fieldErrors.time = selectedSlot.value ? undefined : t('book.err_time')

  return !fieldErrors.fullName && !fieldErrors.phone && !fieldErrors.email && !fieldErrors.service && !fieldErrors.day && !fieldErrors.time
}

/** Focus the first control the visitor still has to fix, so the error is not just red text. */
function focusFirstInvalid() {
  const target = fieldErrors.fullName
    ? formEl.value?.querySelector<HTMLElement>('input[autocomplete="name"]')
    : fieldErrors.phone
      ? formEl.value?.querySelector<HTMLElement>('input[autocomplete="tel"]')
      : fieldErrors.email
        ? formEl.value?.querySelector<HTMLElement>('input[autocomplete="email"]')
        : fieldErrors.service
          ? formEl.value?.querySelector<HTMLElement>('select')
          : fieldErrors.day
            ? formEl.value?.querySelector<HTMLElement>('.bkq-cal-day:not([disabled])')
            : fieldErrors.time
              ? formEl.value?.querySelector<HTMLElement>('.bkq-slot')
              : null
  target?.focus({ preventScroll: false })
  target?.scrollIntoView({ block: 'center', behavior: 'smooth' })
}

async function submit() {
  errorMessage.value = ''
  if (!validate()) {
    await nextTick()
    focusFirstInvalid()
    return
  }
  submitting.value = true
  try {
    const data = await api.post<{
      reference: string
      startsAt: string
      serviceNameAr: string
      serviceNameEn: string
      durationMinutes: number
    }>('/public/bookings', {
      serviceId: selectedServiceId.value,
      startsAt: selectedSlot.value,
      fullName: form.fullName.trim(),
      phone: form.phone.trim(),
      email: form.email.trim() || null,
      notes: form.notes.trim() || null,
      marketingConsent: form.marketingConsent,
      locale: locale.value,
    })
    result.value = data
    // Advertising pixels hear that a booking happened, never who made it.
    if (import.meta.client) {
      window.dispatchEvent(
        new CustomEvent('sorriso:booking-submitted', {
          detail: { service: selectedService.value?.slug, duration: selectedService.value?.durationMinutes },
        }),
      )
    }
  } catch (error) {
    const apiError = error as { status?: number; message?: string }
    if (apiError.status === 409) {
      errorMessage.value = t('book.taken')
      if (selectedDate.value) await loadSlots(selectedDate.value)
    } else {
      errorMessage.value = apiError.message || t('book.error')
    }
  } finally {
    submitting.value = false
  }
}

function reset() {
  result.value = null
  selectedServiceId.value = ''
  selectedDate.value = ''
  selectedSlot.value = ''
  slots.value = []
  monthDays.value = []
  form.fullName = ''
  form.phone = ''
  form.email = ''
  form.notes = ''
  form.marketingConsent = false
}

onMounted(loadServices)
</script>

<template>
  <section class="bkq">
    <div class="bkq-shell">
      <header class="bkq-head">
        <span class="bkq-kicker">{{ t('book.kicker') }}</span>
        <h1 class="bkq-title">{{ t('book.title') }}</h1>
        <p class="bkq-lead">{{ t('book.lead') }}</p>
      </header>

      <!-- Success -->
      <div v-if="result" class="bkq-card bkq-success">
        <span class="bkq-kicker">{{ t('book.reference') }}</span>
        <h2 class="bkq-success-title">{{ t('book.success_title') }}</h2>
        <p class="bkq-ref" dir="ltr">{{ result.reference }}</p>
        <p class="bkq-success-body">{{ t('book.success_body') }}</p>
        <dl class="bkq-summary">
          <div><dt>{{ t('book.service') }}</dt><dd>{{ locale === 'ar' ? result.serviceNameAr : result.serviceNameEn }}</dd></div>
          <div><dt>{{ t('book.date') }}</dt><dd>{{ formatDateTime(result.startsAt) }}</dd></div>
          <div><dt>{{ t('book.duration') }}</dt><dd>{{ num(result.durationMinutes) }} {{ t('book.minutes') }}</dd></div>
        </dl>
        <div class="bkq-success-actions">
          <button type="button" class="bkq-submit" @click="reset">{{ t('book.new_booking') }}</button>
          <NuxtLink class="bkq-link" :to="localePath('/')">{{ t('book.home') }}</NuxtLink>
        </div>
      </div>

      <!-- Form -->
      <form v-else ref="formEl" class="bkq-card" novalidate @submit.prevent="submit">
        <p class="bkq-req-note">{{ t('book.required_note') }}</p>
        <div class="bkq-row">
          <div class="bkq-field">
            <label class="bkq-fl">
              <input v-model="form.fullName" type="text" autocomplete="name" :placeholder="t('book.name')" :aria-invalid="fieldErrors.fullName ? 'true' : undefined" aria-describedby="fieldErrors.fullName ? 'err-fullName' : undefined" required @input="clearError('fullName')">
              <span>{{ t('book.name') }} *</span>
            </label>
            <p v-if="fieldErrors.fullName" id="err-fullName" class="bkq-field-error" role="alert">{{ fieldErrors.fullName }}</p>
          </div>
          <div class="bkq-field">
            <label class="bkq-fl">
              <input v-model="form.phone" type="tel" inputmode="tel" autocomplete="tel" dir="ltr" placeholder="01xxxxxxxxx" :aria-invalid="fieldErrors.phone ? 'true' : undefined" aria-describedby="fieldErrors.phone ? 'err-phone' : undefined" required @input="clearError('phone')">
              <span>{{ t('book.phone') }} *</span>
            </label>
            <p v-if="fieldErrors.phone" id="err-phone" class="bkq-field-error" role="alert">{{ fieldErrors.phone }}</p>
          </div>
        </div>

        <div class="bkq-row bkq-row--single">
          <div class="bkq-field">
            <label class="bkq-fl">
              <input v-model="form.email" type="email" autocomplete="email" dir="ltr" placeholder="name@example.com" :aria-invalid="fieldErrors.email ? 'true' : undefined" aria-describedby="fieldErrors.email ? 'err-email' : undefined" @input="clearError('email')">
              <span>{{ t('book.email') }}</span>
            </label>
            <p v-if="fieldErrors.email" id="err-email" class="bkq-field-error" role="alert">{{ fieldErrors.email }}</p>
          </div>
        </div>

        <div class="bkq-group">
          <h2 class="bkq-q">{{ t('book.service_q') }} *</h2>
          <div class="bkq-fl bkq-fl--select">
            <select v-model="selectedServiceId" required @change="onServiceChange">
              <option value="" disabled>{{ t('book.service_pick') }}</option>
              <option v-for="service in services" :key="service.id" :value="service.id">
                {{ serviceName(service) }} ({{ num(service.durationMinutes) }} {{ t('book.minutes') }})
              </option>
            </select>
            <span>{{ t('book.service') }}</span>
          </div>
          <p v-if="fieldErrors.service" class="bkq-field-error" role="alert">{{ fieldErrors.service }}</p>
          <p v-if="selectedService" class="bkq-hint">{{ serviceDescription(selectedService) }}</p>
        </div>

        <div class="bkq-group">
          <h2 class="bkq-q">{{ t('book.day_q') }} *</h2>
          <p v-if="!selectedServiceId" class="bkq-hint">{{ t('book.pick_service_first') }}</p>
          <div v-else class="bkq-cal">
            <div class="bkq-cal-head">
              <button type="button" class="bkq-cal-nav" :disabled="!canGoPrev" :aria-label="t('book.prevMonth')" @click="shiftMonth(-1)">
                {{ locale === 'ar' ? '›' : '‹' }}
              </button>
              <p class="bkq-cal-title">{{ monthName }}<span class="bkq-cal-year">{{ yearNum(Number(viewMonth.slice(0, 4))) }}</span></p>
              <button type="button" class="bkq-cal-nav" :disabled="!canGoNext" :aria-label="t('book.nextMonth')" @click="shiftMonth(1)">
                {{ locale === 'ar' ? '‹' : '›' }}
              </button>
            </div>
            <div class="bkq-cal-dow">
              <span v-for="(head, index) in weekdayHeads" :key="index">{{ head }}</span>
            </div>
            <div class="bkq-cal-grid">
              <button
                v-for="cell in calendarCells"
                :key="cell.date"
                type="button"
                class="bkq-cal-day"
                :class="{
                  'is-outside': !cell.inMonth,
                  'is-closed': cell.inMonth && (!cell.isOpen || cell.count === 0 || cell.isPast),
                  'is-today': cell.isToday,
                  'is-selected': selectedDate === cell.date,
                }"
                :disabled="!cell.inMonth || !cell.isOpen || cell.count === 0 || cell.isPast"
                @click="chooseDay(cell)"
              >
                {{ dayNumber(cell.date) }}
              </button>
            </div>
            <p v-if="monthLoading" class="bkq-hint">…</p>
          </div>
          <p v-if="fieldErrors.day" class="bkq-field-error" role="alert">{{ fieldErrors.day }}</p>
        </div>

        <div class="bkq-group">
          <h2 class="bkq-q">{{ t('book.time_q') }} *</h2>
          <p v-if="!selectedDate" class="bkq-hint">{{ t('book.pick_day_first') }}</p>
          <p v-else-if="slotsLoading" class="bkq-hint">…</p>
          <p v-else-if="slots.length === 0" class="bkq-hint">{{ dayClosed ? t('book.closed') : t('book.no_slots') }}</p>
          <div v-else class="bkq-slots">
            <button
              v-for="slot in slots"
              :key="slot.startAt"
              type="button"
              class="bkq-slot"
              :class="{ 'is-selected': selectedSlot === slot.startAt }"
              @click="chooseSlot(slot)"
            >
              {{ formatTime(slot.startAt) }}
            </button>
          </div>
          <p v-if="fieldErrors.time" class="bkq-field-error" role="alert">{{ fieldErrors.time }}</p>
        </div>

        <div class="bkq-group">
          <h2 class="bkq-q">{{ t('book.notes_q') }}</h2>
          <label class="bkq-fl bkq-fl--area">
            <textarea v-model="form.notes" rows="4" :placeholder="t('book.notes_hint')" />
            <span>{{ t('book.notes') }}</span>
          </label>
        </div>

        <label class="bkq-consent">
          <input v-model="form.marketingConsent" type="checkbox">
          <span>{{ t('book.consent') }}</span>
        </label>

        <p v-if="errorMessage" class="bkq-error bkq-error--box" role="alert">{{ errorMessage }}</p>

        <div class="bkq-actions">
          <button type="submit" class="bkq-submit" :disabled="submitting">
            {{ submitting ? t('book.submitting') : t('book.submit') }}
          </button>
        </div>
        <p class="bkq-note">{{ t('book.pending_note') }}</p>
        <p class="bkq-note bkq-note--muted">
          {{ t('book.privacy_note') }}
          <NuxtLink :to="localePath('/privacy')" class="bkq-privacy-link">{{ locale === 'ar' ? 'سياسة الخصوصية' : 'Privacy Policy' }}</NuxtLink>
        </p>
      </form>
    </div>
  </section>
</template>

<style scoped>
.bkq {
  background: #F6F0E3;
  padding: clamp(28px, 5vw, 64px) 16px clamp(48px, 7vw, 88px);
}
.bkq-shell { max-width: 880px; margin: 0 auto; }
.bkq-head { text-align: center; margin-bottom: clamp(20px, 3vw, 32px); }
.bkq-kicker {
  display: inline-block; font-size: 11.5px; font-weight: 700; letter-spacing: .12em;
  text-transform: uppercase; color: #246C95;
}
.bkq-title { margin: 10px 0 0; font-size: clamp(28px, 4.4vw, 44px); line-height: 1.15; font-weight: 800; color: #0F2330; }
.bkq-lead { margin: 12px auto 0; max-width: 56ch; font-size: clamp(14px, 1.6vw, 16px); line-height: 1.7; color: #4A5D6B; }

.bkq-card {
  background: #FFFCF5; border: 1px solid #E6DFCF; border-radius: 22px;
  padding: clamp(20px, 3.4vw, 40px); box-shadow: 0 24px 60px -48px rgba(15, 35, 48, .45);
}

.bkq-row { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; }
.bkq-row--single { grid-template-columns: 1fr; margin-top: 18px; }

.bkq-fl { position: relative; display: block; }
.bkq-fl input, .bkq-fl select, .bkq-fl textarea {
  width: 100%; font: inherit; font-size: 15px; color: #0F2330;
  background: #fff; border: 1.5px solid #E6DFCF; border-radius: 14px;
  padding: 18px 16px 12px; outline: none; transition: border-color .15s ease, box-shadow .15s ease;
}
.bkq-fl textarea { min-height: 108px; resize: vertical; }
.bkq-fl select { appearance: none; cursor: pointer; }
.bkq-fl span {
  position: absolute; inset-inline-start: 14px; top: -8px; padding: 0 6px;
  background: #FFFCF5; font-size: 11.5px; font-weight: 700; color: #4A5D6B; pointer-events: none;
}
.bkq-fl input:focus, .bkq-fl select:focus, .bkq-fl textarea:focus {
  border-color: #246C95; box-shadow: 0 0 0 4px rgba(36, 108, 149, .12);
}
.bkq-fl--select::after {
  content: ''; position: absolute; inset-inline-end: 18px; top: 50%; width: 8px; height: 8px;
  border-inline-end: 2px solid #4A5D6B; border-bottom: 2px solid #4A5D6B;
  transform: translateY(-70%) rotate(45deg); pointer-events: none;
}
.bkq-fl--area span { top: -8px; }

.bkq-group { margin-top: 26px; }
.bkq-q { margin: 0 0 12px; font-size: 15px; font-weight: 800; color: #0F2330; }
.bkq-hint { margin: 8px 0 0; font-size: 12.5px; line-height: 1.6; color: #4A5D6B; }

.bkq-cal { width: 100%; border: 1.5px solid #E6DFCF; border-radius: 16px; background: #fff; padding: 12px 12px 14px; }
.bkq-cal-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 10px; }
.bkq-cal-title { display: flex; align-items: baseline; gap: 8px; margin: 0; font-size: 16px; font-weight: 800; color: #123A52; line-height: 1.8; }
.bkq-cal-year { font-family: 'Segoe UI', Tahoma, 'Noto Naskh Arabic', system-ui, sans-serif; font-size: 12.5px; font-weight: 700; color: #4A5D6B; letter-spacing: .01em; }
.bkq-cal-nav {
  width: 32px; height: 32px; display: inline-flex; align-items: center; justify-content: center;
  border: 1.5px solid #E6DFCF; border-radius: 10px; background: #FFFCF5; color: #123A52;
  font: inherit; font-size: 16px; font-weight: 800; line-height: 1; cursor: pointer;
}
.bkq-cal-nav:hover:not(:disabled) { border-color: #246C95; }
.bkq-cal-nav:disabled { opacity: .35; cursor: not-allowed; }
.bkq-cal-dow { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 4px; margin-bottom: 4px; }
.bkq-cal-dow span { text-align: center; font-size: 10.5px; font-weight: 700; color: #4A5D6B; }
.bkq-cal-grid { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 4px; }
.bkq-cal-day {
  height: 44px; display: flex; align-items: center; justify-content: center;
  border: 1.5px solid transparent; border-radius: 10px; background: transparent;
  font: inherit; font-size: 13px; font-weight: 700; color: #0F2330; cursor: pointer;
}
.bkq-cal-day:hover:not(:disabled) { border-color: #246C95; background: #F6F0E3; }
.bkq-cal-day.is-outside { visibility: hidden; }
.bkq-cal-day.is-closed { color: #B9B3A4; cursor: not-allowed; }
.bkq-cal-day.is-today { border-color: #246C95; }
.bkq-cal-day.is-selected { background: #123A52; border-color: #123A52; color: #FFFCF5; }

.bkq-slots { display: grid; grid-template-columns: repeat(auto-fill, minmax(84px, 1fr)); gap: 8px; }
.bkq-slot {
  padding: 11px 6px; border: 1.5px solid #E6DFCF; border-radius: 12px; background: #fff;
  font: inherit; font-size: 13.5px; font-weight: 700; color: #0F2330; cursor: pointer;
}
.bkq-slot:hover { border-color: #246C95; }
.bkq-slot.is-selected { background: #123A52; border-color: #123A52; color: #FFFCF5; }

.bkq-consent { display: flex; align-items: flex-start; gap: 10px; margin-top: 24px; font-size: 13px; line-height: 1.6; color: #4A5D6B; cursor: pointer; }
.bkq-consent input { margin-top: 3px; width: 18px; height: 18px; accent-color: #123A52; flex: none; }

.bkq-error { margin: 10px 0 0; font-size: 12.5px; font-weight: 700; color: #B3261E; }
.bkq-field { display: block; }
.bkq-field-error { margin: 6px 0 0; font-size: 12.5px; font-weight: 700; color: #B3261E; }
.bkq-req-note { margin: 0 0 16px; font-size: 12.5px; font-weight: 600; color: #4A5D6B; }
.bkq-error--box { padding: 12px 14px; border-radius: 12px; background: #FBE7E1; }

.bkq-actions { margin-top: 22px; }
.bkq-privacy-link { font-weight: 600; text-decoration: underline; color: inherit; }
.bkq-submit {
  width: 100%; padding: 16px 20px; border: 0; border-radius: 14px;
  background: #123A52; color: #FFFCF5; font: inherit; font-size: 15.5px; font-weight: 800;
  cursor: pointer; transition: background .15s ease;
}
.bkq-submit:hover { background: #0E2C40; }
.bkq-submit:disabled { opacity: .6; cursor: progress; }
.bkq-note { margin: 12px 0 0; font-size: 12px; line-height: 1.6; color: #4A5D6B; text-align: center; }
.bkq-note--muted { color: #808A93; }

.bkq-success { text-align: center; }
.bkq-success-title { margin: 8px 0 0; font-size: clamp(22px, 3vw, 30px); font-weight: 800; color: #0F2330; }
.bkq-ref { margin: 10px 0 0; font-size: 22px; font-weight: 800; letter-spacing: .08em; color: #246C95; }
.bkq-success-body { margin: 14px auto 0; max-width: 52ch; font-size: 14px; line-height: 1.7; color: #4A5D6B; }
.bkq-summary { margin: 22px 0 0; display: grid; gap: 10px; text-align: start; }
.bkq-summary div { display: flex; justify-content: space-between; gap: 16px; border-bottom: 1px dashed #E6DFCF; padding-bottom: 8px; }
.bkq-summary dt { font-size: 12.5px; color: #4A5D6B; }
.bkq-summary dd { margin: 0; font-size: 13.5px; font-weight: 700; color: #0F2330; }
.bkq-success-actions { display: flex; flex-direction: column; align-items: center; gap: 12px; margin-top: 24px; }
.bkq-link { font-size: 13px; font-weight: 700; color: #246C95; text-decoration: none; }

@media (max-width: 640px) {
  .bkq-row { grid-template-columns: 1fr; }
  .bkq-cal { padding: 10px 8px 12px; }
  .bkq-cal-day { height: 36px; font-size: 12.5px; border-radius: 9px; }
  .bkq-card { border-radius: 18px; }
}
</style>
