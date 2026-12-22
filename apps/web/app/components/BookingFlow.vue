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

const step = ref(1)
const services = ref<ServiceDto[]>([])
const servicesLoading = ref(true)
const selectedServiceId = ref<string>('')
const selectedDate = ref<string>('')
const selectedSlot = ref<string>('')
const monthDays = ref<DayDto[]>([])
const slots = ref<SlotDto[]>([])
const slotsLoading = ref(false)
const dayClosed = ref(false)
const submitting = ref(false)
const errorMessage = ref('')
const result = ref<{ reference: string; startsAt: string; serviceNameAr: string; serviceNameEn: string; durationMinutes: number } | null>(null)
const form = reactive({ fullName: '', phone: '', email: '', notes: '', marketingConsent: false })
const fieldErrors = reactive<{ fullName?: string; phone?: string }>({})

const clinicTz = 'Africa/Cairo'

const selectedService = computed(() => services.value.find((s) => s.id === selectedServiceId.value) || null)

function serviceName(service: ServiceDto | null): string {
  if (!service) return ''
  return locale.value === 'ar' ? service.nameAr : service.nameEn
}

function serviceDescription(service: ServiceDto): string {
  return (locale.value === 'ar' ? service.descriptionAr : service.descriptionEn) || ''
}

function formatTime(iso: string): string {
  return new Intl.DateTimeFormat(locale.value === 'ar' ? 'ar-EG' : 'en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: clinicTz,
  }).format(new Date(iso))
}

function formatDate(iso: string): string {
  return new Intl.DateTimeFormat(locale.value === 'ar' ? 'ar-EG' : 'en-GB', {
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

const strip = computed(() => {
  const byDate = new Map(monthDays.value.map((d) => [d.date, d]))
  const start = todayIso()
  return Array.from({ length: 14 }, (_, index) => {
    const date = addDaysIso(start, index)
    const info = byDate.get(date)
    return { date, isOpen: info?.isOpen ?? false, count: info?.availableCount ?? 0 }
  })
})

function dayLabel(iso: string) {
  return new Intl.DateTimeFormat(locale.value === 'ar' ? 'ar-EG' : 'en-GB', { weekday: 'short', timeZone: clinicTz }).format(new Date(`${iso}T12:00:00Z`))
}

function dayNumber(iso: string) {
  return new Intl.DateTimeFormat(locale.value === 'ar' ? 'ar-EG' : 'en-GB', { day: 'numeric', timeZone: clinicTz }).format(new Date(`${iso}T12:00:00Z`))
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
        step.value = 2
        await loadMonth()
      }
    }
  } finally {
    servicesLoading.value = false
  }
}

async function loadMonth() {
  if (!selectedServiceId.value) return
  const month = todayIso().slice(0, 7)
  const data = await api.get<{ days: DayDto[] }>('/public/availability/month', {
    serviceId: selectedServiceId.value,
    month,
  })
  const nextMonth = addDaysIso(todayIso(), 20).slice(0, 7)
  if (nextMonth !== month) {
    const second = await api.get<{ days: DayDto[] }>('/public/availability/month', {
      serviceId: selectedServiceId.value,
      month: nextMonth,
    })
    monthDays.value = [...data.days, ...second.days]
  } else {
    monthDays.value = data.days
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

async function chooseService(service: ServiceDto) {
  selectedServiceId.value = service.id
  selectedDate.value = ''
  selectedSlot.value = ''
  await loadMonth()
  step.value = 2
}

async function chooseDay(day: { date: string; count: number }) {
  if (day.count === 0) return
  selectedDate.value = day.date
  await loadSlots(day.date)
}

function chooseSlot(slot: SlotDto) {
  selectedSlot.value = slot.startAt
}

function validate(): boolean {
  fieldErrors.fullName = form.fullName.trim().length < 2 ? t('book.name') : undefined
  const digits = form.phone.replace(/[^\d]/g, '')
  fieldErrors.phone = digits.length < 8 ? t('book.phone') : undefined
  return !fieldErrors.fullName && !fieldErrors.phone
}

async function submit() {
  if (!validate()) return
  submitting.value = true
  errorMessage.value = ''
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
      locale: locale.value,
    })
    result.value = data
    step.value = 4
  } catch (error) {
    const apiError = error as { status?: number; message?: string }
    if (apiError.status === 409) {
      errorMessage.value = t('book.taken')
      if (selectedDate.value) await loadSlots(selectedDate.value)
      step.value = 2
    } else {
      errorMessage.value = apiError.message || t('book.error')
    }
  } finally {
    submitting.value = false
  }
}

function reset() {
  result.value = null
  step.value = 1
  selectedServiceId.value = ''
  selectedDate.value = ''
  selectedSlot.value = ''
  slots.value = []
  form.fullName = ''
  form.phone = ''
  form.email = ''
}

onMounted(loadServices)
</script>

<template>
  <section class="section rule">
    <div class="shell">
      <span class="kicker">{{ t('book.kicker') }}</span>
      <h1 class="section-title section-title--lg" style="margin-top:14px">{{ t('book.title') }}</h1>
      <p class="lead" style="margin-top:14px; max-width:60ch">{{ t('book.lead') }}</p>

      <ol v-if="!result" class="bk-steps">
        <li class="bk-step" :class="{ 'is-active': step === 1, 'is-done': step > 1 }"><i>1</i>{{ t('book.step1') }}</li>
        <li class="bk-step" :class="{ 'is-active': step === 2, 'is-done': step > 2 }"><i>2</i>{{ t('book.step2') }}</li>
        <li class="bk-step" :class="{ 'is-active': step === 3 }"><i>3</i>{{ t('book.step3') }}</li>
      </ol>

      <p v-if="errorMessage" class="bk-error" style="margin-bottom:16px">{{ errorMessage }}</p>

      <!-- Step 1: service -->
      <div v-if="step === 1 && !result" class="bk-panel">
        <p v-if="servicesLoading" class="bk-empty">…</p>
        <div v-else-if="services.length === 0" class="bk-empty">{{ t('book.no_slots') }}</div>
        <div v-else class="bk-services">
          <button
            v-for="service in services"
            :key="service.id"
            type="button"
            class="bk-service"
            :class="{ 'is-selected': selectedServiceId === service.id }"
            @click="chooseService(service)"
          >
            <h3>{{ serviceName(service) }}</h3>
            <p>{{ serviceDescription(service) }}</p>
            <span class="bk-meta">{{ service.durationMinutes }} {{ t('book.minutes') }}</span>
          </button>
        </div>
      </div>

      <!-- Step 2: day + time -->
      <div v-else-if="step === 2 && !result" class="bk-panel">
        <div class="bk-summary">
          <dl>
            <dt>{{ t('book.service') }}</dt>
            <dd>{{ serviceName(selectedService) }}</dd>
          </dl>
        </div>

        <div class="bk-strip">
          <button
            v-for="day in strip"
            :key="day.date"
            type="button"
            class="bk-day"
            :class="{ 'is-selected': selectedDate === day.date }"
            :disabled="!day.isOpen || day.count === 0"
            @click="chooseDay(day)"
          >
            <span>{{ dayLabel(day.date) }}</span>
            <b>{{ dayNumber(day.date) }}</b>
            <small>{{ day.count > 0 ? `${day.count}` : '—' }}</small>
          </button>
        </div>

        <p v-if="!selectedDate" class="bk-empty">{{ t('book.date') }}</p>
        <p v-else-if="slotsLoading" class="bk-empty">…</p>
        <p v-else-if="slots.length === 0" class="bk-empty">{{ dayClosed ? t('book.closed') : t('book.no_slots') }}</p>
        <div v-else class="bk-slots">
          <button
            v-for="slot in slots"
            :key="slot.startAt"
            type="button"
            class="bk-slot"
            :class="{ 'is-selected': selectedSlot === slot.startAt }"
            @click="chooseSlot(slot)"
          >
            {{ formatTime(slot.startAt) }}
          </button>
        </div>

        <div class="bk-actions">
          <button type="button" class="btn btn-outline" @click="step = 1">{{ t('book.back') }}</button>
          <button type="button" class="btn btn-primary" :disabled="!selectedSlot" @click="step = 3">{{ t('book.next') }}</button>
        </div>
      </div>

      <!-- Step 3: details -->
      <div v-else-if="step === 3 && !result" class="bk-panel bk-panel--card">
        <div class="bk-summary">
          <dl>
            <dt>{{ t('book.service') }}</dt>
            <dd>{{ serviceName(selectedService) }}</dd>
            <dt>{{ t('book.date') }}</dt>
            <dd>{{ formatDateTime(selectedSlot) }}</dd>
          </dl>
        </div>

        <form class="bk-form" novalidate @submit.prevent="submit">
          <h2 class="bk-form-title">{{ t('book.form_title') }}</h2>
          <div class="bk-field">
            <label for="bk-name">{{ t('book.name') }}</label>
            <input id="bk-name" v-model="form.fullName" type="text" autocomplete="name" required>
            <span v-if="fieldErrors.fullName" class="bk-error">{{ fieldErrors.fullName }}</span>
          </div>
          <div class="bk-field-row">
            <div class="bk-field">
              <label for="bk-phone">{{ t('book.phone') }}</label>
              <input id="bk-phone" v-model="form.phone" type="tel" inputmode="tel" autocomplete="tel" dir="ltr" required>
              <span v-if="fieldErrors.phone" class="bk-error">{{ fieldErrors.phone }}</span>
            </div>
            <div class="bk-field">
              <label for="bk-email">{{ t('book.email') }}</label>
              <input id="bk-email" v-model="form.email" type="email" autocomplete="email" dir="ltr">
              <small class="bk-hint">{{ t('book.email_hint') }}</small>
            </div>
          </div>
          <div class="bk-field">
            <label for="bk-notes">{{ t('book.notes') }}</label>
            <textarea id="bk-notes" v-model="form.notes" rows="3" :placeholder="t('book.notes_hint')" />
          </div>
          <label class="bk-consent">
            <input v-model="form.marketingConsent" type="checkbox">
            <span>{{ t('book.consent') }}</span>
          </label>

          <div class="bk-actions bk-actions--form">
            <button type="button" class="bk-back" @click="step = 2">{{ t('book.back') }}</button>
            <button type="submit" class="bk-submit" :disabled="submitting">
              {{ submitting ? t('book.submitting') : t('book.submit') }}
            </button>
          </div>
          <p class="bk-privacy">{{ t('book.privacy_note') }}</p>
        </form>
      </div>

      <!-- Success -->
      <div v-if="result" class="bk-success">
        <span class="kicker">{{ t('book.reference') }}</span>
        <h2>{{ t('book.success_title') }}</h2>
        <p class="bk-ref" dir="ltr">{{ result.reference }}</p>
        <p style="margin-top:14px; max-width:60ch">{{ t('book.success_body') }}</p>
        <div class="bk-summary" style="margin-top:22px">
          <dl>
            <dt>{{ t('book.service') }}</dt>
            <dd>{{ locale === 'ar' ? result.serviceNameAr : result.serviceNameEn }}</dd>
            <dt>{{ t('book.date') }}</dt>
            <dd>{{ formatDateTime(result.startsAt) }}</dd>
            <dt>{{ t('book.duration') }}</dt>
            <dd>{{ result.durationMinutes }} {{ t('book.minutes') }}</dd>
          </dl>
        </div>
        <div class="bk-actions" style="margin-top:24px">
          <button type="button" class="btn btn-primary" @click="reset">{{ t('book.new_booking') }}</button>
          <NuxtLink class="link-arrow" to="/">{{ t('book.home') }}</NuxtLink>
        </div>
      </div>
    </div>
  </section>
</template>
