<script setup lang="ts">
definePageMeta({ layout: 'admin2', middleware: 'admin-auth', perm: 'VIEW_APPOINTMENTS' })

interface AppointmentDto {
  id: string
  reference: string
  status: string
  startsAt: string
  endsAt: string
  serviceId: string
  serviceNameAr: string
  serviceNameEn: string
  serviceDurationMinutes: number
  patient: { id: string; fullName: string; phone: string; email: string | null }
}

interface ServiceDto {
  id: string
  slug: string
  nameAr: string
  nameEn: string
  durationMinutes: number
  isActive: boolean
}

interface WorkingHourDto {
  dayOfWeek: number
  isOpen: boolean
  openTime: string
  closeTime: string
}

const api = useApi()
const { t, locale: adminLocale, serviceName, num, formatDay, errorText } = useAdminI18n()

// Each dashboard page names itself in the browser tab.
useHead({ title: () => `${t('calTitle')} · ${t('brand')}` })
const { errors: fieldErrors, check, clear: clearFieldErrors, focusFirst } = useAdminFormErrors()
const draftFormEl = ref<HTMLFormElement | null>(null)
const { can } = useAdminAuth()

const tz = 'Africa/Cairo'
const ROW_H = 56

/* ------------------------------- date plumbing ------------------------------ */
/* Calendar dates are plain clinic-day keys (yyyy-mm-dd), never Date objects, so a
   browser in another timezone can never shift a day column. */

function isoDate(date: Date): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(date)
}

function addDaysKey(key: string, days: number): string {
  const d = new Date(`${key}T12:00:00Z`)
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}

function weekdayOf(key: string): number {
  return new Date(`${key}T12:00:00Z`).getUTCDay()
}

function startOfWeekKey(key: string): string {
  return addDaysKey(key, -weekdayOf(key))
}

function monthKeyOf(key: string): string {
  return `${key.slice(0, 7)}-01`
}

function lastDayOfMonth(key: string): string {
  const first = monthKeyOf(key)
  let cursor = first
  while (cursor.slice(0, 7) === first.slice(0, 7)) cursor = addDaysKey(cursor, 1)
  return addDaysKey(cursor, -1)
}

function shiftMonthKey(key: string, months: number): string {
  const [y, m] = key.split('-').map(Number)
  const total = (y as number) * 12 + ((m as number) - 1) + months
  const year = Math.floor(total / 12)
  const month = (total % 12) + 1
  return `${year}-${String(month).padStart(2, '0')}-01`
}

/** Wall-clock parts of an instant, read in clinic time. */
function tzParts(iso: string): { date: string; minutes: number } {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false,
  }).formatToParts(new Date(iso))
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '00'
  return {
    date: `${get('year')}-${get('month')}-${get('day')}`,
    minutes: (Number(get('hour')) % 24) * 60 + Number(get('minute')),
  }
}

/** A clinic wall-clock date + time as a real instant, with the clinic's own offset. */
function clinicInstant(dateKey: string, time: string): string {
  const naive = new Date(`${dateKey}T${time}:00Z`)
  const offsetAt = (d: Date) => {
    const name = new Intl.DateTimeFormat('en-US', { timeZone: tz, timeZoneName: 'longOffset' })
      .formatToParts(d).find((p) => p.type === 'timeZoneName')?.value ?? 'GMT+02:00'
    const m = name.match(/GMT([+-])(\d{2}):?(\d{2})?/)
    if (!m) return 120
    return (m[1] === '-' ? -1 : 1) * (Number(m[2]) * 60 + Number(m[3] ?? 0))
  }
  const first = offsetAt(naive)
  const guess = new Date(naive.getTime() - first * 60000)
  const second = offsetAt(guess)
  return new Date(naive.getTime() - second * 60000).toISOString()
}

/* ---------------------------------- state ---------------------------------- */

const view = ref<'week' | 'month' | 'day'>('week')
const todayKey = ref(isoDate(new Date()))
const cursorKey = ref(todayKey.value)
const appointments = ref<AppointmentDto[]>([])
const services = ref<ServiceDto[]>([])
const workingHours = ref<WorkingHourDto[]>([])
const loading = ref(false)
const error = ref('')
const notice = ref('')

const range = computed(() => {
  if (view.value === 'day') return { from: cursorKey.value, to: cursorKey.value }
  if (view.value === 'week') {
    const from = startOfWeekKey(cursorKey.value)
    return { from, to: addDaysKey(from, 6) }
  }
  const from = startOfWeekKey(monthKeyOf(cursorKey.value))
  const to = addDaysKey(startOfWeekKey(lastDayOfMonth(cursorKey.value)), 6)
  return { from, to }
})

async function load() {
  loading.value = true
  error.value = ''
  try {
    const result = await api.get<{ appointments: AppointmentDto[] }>('/admin/appointments/calendar', range.value)
    appointments.value = result.appointments
  } catch (err) {
    error.value = errorText(err)
  } finally {
    loading.value = false
  }
}

async function loadSupport() {
  try {
    const [svc, hours] = await Promise.all([
      api.get<{ services: ServiceDto[] }>('/admin/services', { includeInactive: false }),
      api.get<{ workingHours: WorkingHourDto[] }>('/admin/availability/working-hours'),
    ])
    services.value = svc.services
    workingHours.value = hours.workingHours
  } catch {
    // The grid still works with its default window.
  }
}

onMounted(() => {
  // A seven-column week grid does not fit a phone, so the calendar opens on the
  // day that matters there. Done after hydration so the tab and the grid agree.
  if (window.innerWidth < 720) view.value = 'day'
  load()
  loadSupport()
})

watch([view, cursorKey, range], load, { deep: true })

/* ------------------------------- grid window ------------------------------- */

const toMinutes = (time: string): number => {
  const [h, m] = time.split(':').map(Number)
  return (h as number) * 60 + (m as number)
}

const gridStart = computed(() => {
  const open = workingHours.value.filter((h) => h.isOpen).map((h) => toMinutes(h.openTime))
  const earliest = open.length ? Math.min(...open) : 9 * 60
  return Math.max(0, Math.floor(earliest / 60))
})

const gridEnd = computed(() => {
  const close = workingHours.value.filter((h) => h.isOpen).map((h) => toMinutes(h.closeTime))
  const latest = close.length ? Math.max(...close) : 21 * 60
  return Math.min(24, Math.max(gridStart.value + 4, Math.ceil(latest / 60)))
})

const hourRows = computed(() => {
  const rows: number[] = []
  for (let h = gridStart.value; h < gridEnd.value; h += 1) rows.push(h)
  return rows
})

const bodyHeight = computed(() => hourRows.value.length * ROW_H)

function isClosedDay(key: string): boolean {
  if (!workingHours.value.length) return false
  const row = workingHours.value.find((h) => h.dayOfWeek === weekdayOf(key))
  return row ? !row.isOpen : false
}

/* --------------------------------- labels --------------------------------- */

const localeTag = computed(() => (adminLocale.value === 'ar' ? 'ar-EG' : 'en-GB'))

function hourLabel(hour: number): string {
  return new Intl.DateTimeFormat(localeTag.value, {
    hour: 'numeric', hour12: true, timeZone: 'UTC',
  }).format(new Date(Date.UTC(2026, 0, 1, hour)))
}

function timeLabel(iso: string): string {
  return new Intl.DateTimeFormat(localeTag.value, {
    timeZone: tz, hour: 'numeric', minute: '2-digit', hour12: true,
  }).format(new Date(iso))
}

function dayHeadLabel(key: string): string {
  return new Intl.DateTimeFormat(localeTag.value, { timeZone: tz, weekday: 'short' }).format(new Date(`${key}T12:00:00Z`))
}

function weekdayName(key: string): string {
  return new Intl.DateTimeFormat(localeTag.value, { timeZone: tz, weekday: 'long' }).format(new Date(`${key}T12:00:00Z`))
}

const title = computed(() => {
  const fmt = new Intl.DateTimeFormat(localeTag.value, { timeZone: tz, day: 'numeric', month: 'long', year: 'numeric' })
  if (view.value === 'day') return fmt.format(new Date(`${cursorKey.value}T12:00:00Z`))
  if (view.value === 'month') {
    return new Intl.DateTimeFormat(localeTag.value, { timeZone: tz, month: 'long', year: 'numeric' })
      .format(new Date(`${monthKeyOf(cursorKey.value)}T12:00:00Z`))
  }
  const from = range.value.from
  const to = range.value.to
  return `${fmt.format(new Date(`${from}T12:00:00Z`))} — ${fmt.format(new Date(`${to}T12:00:00Z`))}`
})

/* -------------------------------- grouping -------------------------------- */

const byDay = computed(() => {
  const map = new Map<string, AppointmentDto[]>()
  for (const item of appointments.value) {
    const key = tzParts(item.startsAt).date
    const list = map.get(key) ?? []
    list.push(item)
    map.set(key, list)
  }
  for (const list of map.values()) list.sort((a, b) => a.startsAt.localeCompare(b.startsAt))
  return map
})

const visibleDays = computed(() => {
  if (view.value === 'day') return [cursorKey.value]
  const from = range.value.from
  return Array.from({ length: 7 }, (_, i) => addDaysKey(from, i))
})

const weekHeader = computed(() => visibleDays.value.map((key) => dayHeadLabel(key)))

interface PlacedEvent {
  item: AppointmentDto
  top: number
  height: number
  lane: number
  lanes: number
}

function layoutForDay(key: string): PlacedEvent[] {
  const items = byDay.value.get(key) ?? []
  const placed: PlacedEvent[] = []
  const laneEnds: number[] = []
  for (const item of items) {
    const startMinutes = tzParts(item.startsAt).minutes
    const duration = item.serviceDurationMinutes || 30
    const top = Math.max(0, ((startMinutes - gridStart.value * 60) / 60) * ROW_H)
    const height = Math.max(30, (duration / 60) * ROW_H - 2)
    if (top >= bodyHeight.value) continue
    let lane = laneEnds.findIndex((end) => end <= top)
    if (lane === -1) {
      lane = laneEnds.length
      laneEnds.push(0)
    }
    laneEnds[lane] = top + height
    placed.push({ item, top, height, lane, lanes: 1 })
  }
  const lanes = Math.max(1, laneEnds.length)
  return placed.map((p) => ({ ...p, lanes }))
}

function eventStyle(ev: PlacedEvent) {
  const width = 100 / ev.lanes
  return {
    top: `${ev.top}px`,
    height: `${ev.height}px`,
    insetInlineStart: `${ev.lane * width}%`,
    width: `calc(${width}% - 6px)`,
  }
}

function toneClass(status: string): string {
  return `is-${status.toLowerCase()}`
}

const legend = computed(() => ['PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED', 'NO_SHOW'])
const statusLabel = (status: string): string => {
  const map: Record<string, string> = {
    PENDING: t('statusPending'), CONFIRMED: t('statusConfirmed'), COMPLETED: t('statusCompleted'),
    CANCELLED: t('statusCancelled'), REJECTED: t('statusRejected'), NO_SHOW: t('statusNoShow'),
  }
  return map[status] ?? status
}

/* --------------------------------- month ---------------------------------- */

interface MonthCell {
  key: string
  dayNumber: number
  inMonth: boolean
  closed: boolean
  items: AppointmentDto[]
}

const monthWeeks = computed(() => {
  const month = cursorKey.value.slice(0, 7)
  const from = range.value.from
  const weeks: MonthCell[][] = []
  let week: MonthCell[] = []
  for (let i = 0; i < 42; i += 1) {
    const key = addDaysKey(from, i)
    week.push({
      key,
      dayNumber: Number(key.slice(8, 10)),
      inMonth: key.slice(0, 7) === month,
      closed: isClosedDay(key),
      items: byDay.value.get(key) ?? [],
    })
    if (week.length === 7) {
      weeks.push(week)
      week = []
    }
  }
  // Drop a trailing all-next-month row so a 5-week month does not show a dead row.
  return weeks.filter((w) => w.some((cell) => cell.inMonth))
})

/* -------------------------------- navigation ------------------------------- */

function shift(step: number) {
  if (view.value === 'day') cursorKey.value = addDaysKey(cursorKey.value, step)
  else if (view.value === 'week') cursorKey.value = addDaysKey(cursorKey.value, step * 7)
  else cursorKey.value = shiftMonthKey(cursorKey.value, step)
}

function goToday() {
  todayKey.value = isoDate(new Date())
  cursorKey.value = todayKey.value
}

/* ------------------------------ create modal ------------------------------- */

const draft = ref<{ date: string; time: string } | null>(null)
const dateInput = ref<HTMLInputElement | null>(null)
const timeInput = ref<HTMLInputElement | null>(null)
const form = ref({ serviceId: '', fullName: '', phone: '', email: '', status: 'CONFIRMED', notes: '' })
const saving = ref(false)
const formError = ref('')

function defaultServiceId(): string {
  const active = services.value.find((s) => s.isActive)
  return active ? active.id : ''
}

function openCreate(dateKey: string, minutes: number) {
  if (!can('CREATE_APPOINTMENTS')) return
  const snapped = Math.min(Math.max(minutes, gridStart.value * 60), gridEnd.value * 60 - 15)
  const rounded = Math.round(snapped / 15) * 15
  const time = `${String(Math.floor(rounded / 60)).padStart(2, '0')}:${String(rounded % 60).padStart(2, '0')}`
  draft.value = { date: dateKey, time }
  form.value = { serviceId: defaultServiceId(), fullName: '', phone: '', email: '', status: 'CONFIRMED', notes: '' }
  formError.value = ''
  clearFieldErrors()
}

/** Display values for the create form: Arabic-Indic digits and Arabic order, ISO kept underneath. */
const dateDisplay = computed(() => (draft.value ? formatDay(draft.value.date) : ''))

const timeDisplay = computed(() => {
  if (!draft.value) return ''
  const [h, m] = draft.value.time.split(':').map(Number)
  return new Intl.DateTimeFormat(localeTag.value, { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'UTC' })
    .format(new Date(Date.UTC(2026, 0, 1, h as number, m as number)))
})

function openNative(ref: unknown) {
  const el = ref as HTMLInputElement | null
  if (!el) return
  try {
    if (typeof el.showPicker === 'function') el.showPicker()
    else el.click()
  } catch {
    el.click()
  }
}

function onSlotClick(day: string, event: MouseEvent) {
  if (!can('CREATE_APPOINTMENTS')) return
  const body = event.currentTarget as HTMLElement
  const rect = body.getBoundingClientRect()
  const offset = event.clientY - rect.top
  const minutes = gridStart.value * 60 + (offset / ROW_H) * 60
  openCreate(day, minutes)
}

function onMonthCellClick(cell: MonthCell, event: MouseEvent) {
  if ((event.target as HTMLElement).closest('.cal-chip, .cal-more')) return
  openCreate(cell.key, gridStart.value * 60)
}

async function save() {
  if (!draft.value) return
  const ok = check({
    serviceId: { value: form.value.serviceId, label: t('calService') },
    fullName: { value: form.value.fullName, label: t('calName'), minLength: 2 },
    phone: { value: form.value.phone.replace(/[^\d]/g, ''), label: t('calPhone'), minLength: 8 },
    email: { value: form.value.email.trim(), label: t('calEmail'), kind: 'email' },
  })
  if (!ok) {
    await focusFirst(draftFormEl.value)
    return
  }
  saving.value = true
  formError.value = ''
  try {
    await api.post('/admin/appointments', {
      patient: {
        fullName: form.value.fullName.trim(),
        phone: form.value.phone.trim(),
        email: form.value.email.trim() ? form.value.email.trim() : null,
      },
      serviceId: form.value.serviceId,
      startsAt: clinicInstant(draft.value.date, draft.value.time),
      status: form.value.status,
      internalNotes: form.value.notes.trim() ? form.value.notes.trim() : null,
    })
    draft.value = null
    notice.value = t('calCreated')
    await load()
    setTimeout(() => (notice.value = ''), 4000)
  } catch (err) {
    formError.value = errorText(err)
  } finally {
    saving.value = false
  }
}

function openAppointment(item: AppointmentDto) {
  navigateTo(`/admin/appointments?focus=${item.id}`)
}
</script>

<template>
  <div class="cal-page">
    <header class="adm-page-head items-center">
      <div>
        <h1 class="adm-page-title">{{ t('calTitle') }}</h1>
        <p class="adm-page-sub">{{ title }}</p>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <div class="cal-seg">
          <button :class="{ 'is-on': view === 'day' }" @click="view = 'day'">{{ t('calDay') }}</button>
          <button :class="{ 'is-on': view === 'week' }" @click="view = 'week'">{{ t('calWeek') }}</button>
          <button :class="{ 'is-on': view === 'month' }" @click="view = 'month'">{{ t('calMonth') }}</button>
        </div>
        <button class="adm-btn !px-2.5" :aria-label="t('apPrev')" @click="shift(-1)">‹</button>
        <button class="adm-btn" @click="goToday">{{ t('calToday') }}</button>
        <button class="adm-btn !px-2.5" :aria-label="t('apNext')" @click="shift(1)">›</button>
        <button v-if="can('CREATE_APPOINTMENTS')" class="adm-btn adm-btn--primary" @click="openCreate(cursorKey, gridStart * 60)">
          {{ t('calNew') }}
        </button>
      </div>
    </header>

    <p v-if="error" class="adm-alert adm-alert--error mb-3">{{ error }}</p>
    <p v-if="notice" class="adm-alert mb-3 cal-notice">{{ notice }}</p>

    <div class="cal-legend">
      <span class="cal-legend-label">{{ t('calLegend') }}</span>
      <span v-for="status in legend" :key="status" class="cal-legend-item">
        <i class="cal-dot" :class="toneClass(status)" />{{ statusLabel(status) }}
      </span>
      <span class="cal-legend-hint">{{ t('calHint') }}</span>
    </div>

    <!-- Month: dense day cells, chips inside the cell, today marked. -->
    <div v-if="view === 'month'" class="adm-card cal-month">
      <div class="cal-month-dow-row">
        <div v-for="(label, i) in weekHeader" :key="i" class="cal-month-dow">{{ label }}</div>
      </div>
      <div v-for="(week, wi) in monthWeeks" :key="wi" class="cal-month-week">
        <div
          v-for="cell in week"
          :key="cell.key"
          class="cal-month-cell"
          :class="{ 'is-out': !cell.inMonth, 'is-closed': cell.closed, 'is-today': cell.key === todayKey }"
          @click="onMonthCellClick(cell, $event)"
        >
          <div class="cal-month-daynum">
            <span class="cal-daynum" :class="{ 'is-today': cell.key === todayKey }">{{ num(cell.dayNumber) }}</span>
            <span v-if="cell.closed" class="cal-closed-tag">{{ t('calClosed') }}</span>
          </div>
          <ul class="cal-month-events">
            <li
              v-for="item in cell.items.slice(0, 3)"
              :key="item.id"
              class="cal-chip"
              :class="toneClass(item.status)"
              @click.stop="openAppointment(item)"
            >
              <span class="cal-chip-time">{{ timeLabel(item.startsAt) }}</span>
              <span class="cal-chip-name">{{ item.patient.fullName }}</span>
            </li>
            <li v-if="cell.items.length > 3" class="cal-more">
              +{{ num(cell.items.length - 3) }} {{ t('calMore') }}
            </li>
          </ul>
        </div>
      </div>
    </div>

    <!-- Week and day: time grid, appointments placed by time, empty slot opens the form. -->
    <div v-else class="adm-card cal-card">
      <div class="cal-scroll">
        <div class="cal-grid" :class="{ 'is-day': view === 'day' }">
          <div class="cal-gutter">
            <div class="cal-gutter-head" />
            <div v-for="h in hourRows" :key="h" class="cal-hour-label" :style="{ height: ROW_H + 'px' }">
              {{ hourLabel(h) }}
            </div>
          </div>
          <div
            v-for="day in visibleDays"
            :key="day"
            class="cal-col"
            :class="{ 'is-today': day === todayKey, 'is-closed': isClosedDay(day) }"
          >
            <div class="cal-col-head">
              <span class="cal-col-dow">{{ dayHeadLabel(day) }}</span>
              <span class="cal-daynum" :class="{ 'is-today': day === todayKey }">{{ num(Number(day.slice(8, 10))) }}</span>
            </div>
            <div class="cal-col-body" :style="{ height: bodyHeight + 'px' }" @click="onSlotClick(day, $event)">
              <div v-for="h in hourRows" :key="h" class="cal-cell" :style="{ height: ROW_H + 'px' }" />
              <div
                v-for="ev in layoutForDay(day)"
                :key="ev.item.id"
                class="cal-event"
                :class="toneClass(ev.item.status)"
                :style="eventStyle(ev)"
                :title="`${timeLabel(ev.item.startsAt)} · ${ev.item.patient.fullName}`"
                @click.stop="openAppointment(ev.item)"
              >
                <span class="cal-event-time">{{ timeLabel(ev.item.startsAt) }}</span>
                <span class="cal-event-name">{{ ev.item.patient.fullName }}</span>
                <span v-if="ev.height >= 44" class="cal-event-svc">{{ serviceName({ nameAr: ev.item.serviceNameAr, nameEn: ev.item.serviceNameEn }) }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Create form, opened by a slot click with that time already filled in. -->
    <div v-if="draft" class="adm-modal-backdrop flex items-center justify-center p-4" @click.self="draft = null">
      <form ref="draftFormEl" class="adm-modal w-full max-w-[520px] p-6" novalidate @submit.prevent="save">
        <h2 class="mb-1 text-lg font-bold">{{ t('calCreate') }}</h2>
        <p class="mb-4 text-xs adm-muted">{{ weekdayName(draft.date) }} · {{ dateDisplay }}</p>
        <div class="grid grid-cols-2 gap-3">
          <div class="col-span-2">
            <label class="adm-label">{{ t('calService') }}</label>
            <select v-model="form.serviceId" class="adm-input" :class="{ 'is-invalid': fieldErrors.serviceId }" data-field="serviceId">
              <option v-for="svc in services" :key="svc.id" :value="svc.id">{{ serviceName(svc) }}</option>
            </select>
            <p v-if="fieldErrors.serviceId" class="adm-field-error" role="alert">{{ fieldErrors.serviceId }}</p>
          </div>
          <div>
            <label class="adm-label">{{ t('calName') }}</label>
            <input v-model="form.fullName" class="adm-input" :class="{ 'is-invalid': fieldErrors.fullName }" data-field="fullName">
            <p v-if="fieldErrors.fullName" class="adm-field-error" role="alert">{{ fieldErrors.fullName }}</p>
          </div>
          <div>
            <label class="adm-label">{{ t('calPhone') }}</label>
            <input v-model="form.phone" class="adm-input" :class="{ 'is-invalid': fieldErrors.phone }" data-field="phone" inputmode="tel">
            <p v-if="fieldErrors.phone" class="adm-field-error" role="alert">{{ fieldErrors.phone }}</p>
          </div>
          <div class="col-span-2">
            <label class="adm-label">{{ t('calEmail') }}</label>
            <input v-model="form.email" class="adm-input" :class="{ 'is-invalid': fieldErrors.email }" data-field="email" type="email">
            <p v-if="fieldErrors.email" class="adm-field-error" role="alert">{{ fieldErrors.email }}</p>
          </div>
          <div>
            <label class="adm-label" for="cal-date-btn">{{ t('apDate') }}</label>
            <div class="cal-field">
              <button id="cal-date-btn" type="button" class="adm-input cal-pick" @click="openNative(dateInput)">
                <span>{{ dateDisplay }}</span>
                <span class="cal-pick-icon" aria-hidden="true">▾</span>
              </button>
              <input ref="dateInput" v-model="draft.date" class="cal-native" type="date" tabindex="-1" :aria-label="t('apDate')">
            </div>
          </div>
          <div>
            <label class="adm-label" for="cal-time-btn">{{ t('apTime') }}</label>
            <div class="cal-field">
              <button id="cal-time-btn" type="button" class="adm-input cal-pick" @click="openNative(timeInput)">
                <span>{{ timeDisplay }}</span>
                <span class="cal-pick-icon" aria-hidden="true">▾</span>
              </button>
              <input ref="timeInput" v-model="draft.time" class="cal-native" type="time" tabindex="-1" :aria-label="t('apTime')">
            </div>
          </div>
          <div>
            <label class="adm-label">{{ t('apStatus') }}</label>
            <select v-model="form.status" class="adm-input">
              <option value="CONFIRMED">{{ statusLabel('CONFIRMED') }}</option>
              <option value="PENDING">{{ statusLabel('PENDING') }}</option>
            </select>
          </div>
          <div class="col-span-2">
            <label class="adm-label">{{ t('apNotes') }}</label>
            <textarea v-model="form.notes" class="adm-input" rows="2" />
          </div>
        </div>
        <p v-if="formError" class="adm-alert adm-alert--error mt-3">{{ formError }}</p>
        <div class="mt-5 flex justify-end gap-2">
          <button type="button" class="adm-btn" @click="draft = null">{{ t('apCancel') }}</button>
          <button type="submit" class="adm-btn adm-btn--primary" :disabled="saving">
            {{ saving ? t('calCreating') : t('calCreate') }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<style scoped>
.cal-page { --row-h: 56px; }
.cal-notice { background: var(--adm-success-tint); color: var(--adm-success); border: 1px solid transparent; }

.cal-seg { display: inline-flex; border: 1px solid var(--adm-border); border-radius: var(--adm-control-radius); overflow: hidden; background: var(--adm-surface); }
.cal-seg button { padding: 7px 14px; font-size: 12.5px; font-weight: 600; color: var(--adm-muted); }
.cal-seg button.is-on { background: var(--adm-accent); color: #fff; }

.cal-legend { display: flex; flex-wrap: wrap; align-items: center; gap: 14px; margin-bottom: 12px; font-size: 11.5px; color: var(--adm-muted); }
.cal-legend-label { font-weight: 700; color: var(--adm-ink); }
.cal-legend-item { display: inline-flex; align-items: center; gap: 6px; }
.cal-legend-hint { margin-inline-start: auto; color: var(--adm-faint); }
.cal-dot { width: 9px; height: 9px; border-radius: 3px; display: inline-block; }

/* status tones, brand palette only */
.is-pending { background: var(--adm-warn-tint); color: var(--adm-warn); border-color: #E8D9B4; }
.is-confirmed { background: var(--adm-accent-tint); color: var(--adm-accent-deep); border-color: #C9DCE7; }
.is-completed { background: var(--adm-success-tint); color: var(--adm-success); border-color: #C7E2D2; }
.is-cancelled, .is-rejected { background: var(--adm-danger-tint); color: var(--adm-danger); border-color: #F0CFC6; }
.is-no_show { background: #F0EEE6; color: #6B5A2E; border-color: #E2DCC8; }

.cal-card { padding: 0; overflow: hidden; }
.cal-scroll { max-height: 66vh; overflow: auto; }

.cal-grid { display: grid; grid-template-columns: 58px repeat(7, minmax(0, 1fr)); min-width: 720px; }
.cal-grid.is-day { grid-template-columns: 58px minmax(0, 1fr); }

.cal-gutter { position: sticky; inset-inline-start: 0; background: var(--adm-surface); z-index: 2; border-inline-end: 1px solid var(--adm-border); }
.cal-gutter-head { position: sticky; top: 0; height: 44px; background: var(--adm-surface); z-index: 3; border-bottom: 1px solid var(--adm-border); }
.cal-hour-label { display: flex; justify-content: center; padding-top: 2px; font-size: 10.5px; color: var(--adm-faint); border-bottom: 1px solid transparent; }

.cal-col { border-inline-end: 1px solid var(--adm-border); min-width: 0; }
.cal-col:last-child { border-inline-end: none; }
.cal-col-head { position: sticky; top: 0; z-index: 3; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; height: 44px; background: var(--adm-surface); border-bottom: 1px solid var(--adm-border); }
.cal-col-dow { font-size: 10.5px; font-weight: 700; letter-spacing: .04em; text-transform: uppercase; color: var(--adm-muted); }
.cal-col.is-today .cal-col-head { background: var(--adm-accent-soft); }
.cal-col.is-closed .cal-col-body { background: repeating-linear-gradient(135deg, #FBF7EE 0 8px, #F6F0E3 8px 16px); }
.cal-col-body { position: relative; cursor: pointer; }
.cal-cell { border-bottom: 1px solid var(--adm-border); }
.cal-cell:hover { background: var(--adm-accent-soft); }

.cal-daynum { display: inline-flex; align-items: center; justify-content: center; min-width: 22px; height: 22px; border-radius: 999px; font-size: 12px; font-weight: 700; color: var(--adm-ink); }
.cal-daynum.is-today { background: var(--adm-accent); color: #fff; }

.cal-event { position: absolute; display: flex; flex-wrap: wrap; flex-direction: row; align-items: baseline; gap: 0 5px; padding: 3px 6px; border-radius: 7px; border: 1px solid transparent; font-size: 10.5px; line-height: 1.25; overflow: hidden; cursor: pointer; }
.cal-event:hover { filter: brightness(.97); }
.cal-event-time { font-weight: 700; }
.cal-event-name { font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; flex: 1 1 auto; }
.cal-event-svc { opacity: .75; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; flex: 1 1 100%; }

.cal-pick { display: flex; align-items: center; justify-content: space-between; gap: 8px; text-align: start; cursor: pointer; }
.cal-pick-icon { color: var(--adm-faint); font-size: 10px; }
.cal-field { position: relative; }
.cal-native { position: absolute; inset: 0; width: 100%; height: 100%; padding: 0; border: 0; opacity: 0; cursor: pointer; }

.cal-month { padding: 0; overflow: hidden; }
.cal-month-dow-row { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); background: var(--adm-surface-alt); border-bottom: 1px solid var(--adm-border); }
.cal-month-dow { padding: 9px 6px; text-align: center; font-size: 10.5px; font-weight: 700; letter-spacing: .04em; text-transform: uppercase; color: var(--adm-muted); }
.cal-month-week { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); border-bottom: 1px solid var(--adm-border); }
.cal-month-week:last-child { border-bottom: none; }
.cal-month-cell { min-height: 104px; padding: 5px 6px 6px; border-inline-end: 1px solid var(--adm-border); cursor: pointer; }
.cal-month-cell:last-child { border-inline-end: none; }
.cal-month-cell:hover { background: var(--adm-surface-alt); }
.cal-month-cell.is-out { background: #FBF8F1; opacity: .55; }
.cal-month-cell.is-today { background: var(--adm-accent-soft); }
.cal-month-cell.is-closed { background-image: repeating-linear-gradient(135deg, transparent 0 10px, #F6F0E3 10px 20px); }
.cal-month-daynum { display: flex; align-items: center; justify-content: space-between; margin-bottom: 4px; }
.cal-closed-tag { font-size: 9px; font-weight: 700; color: var(--adm-faint); }
.cal-month-events { display: flex; flex-direction: column; gap: 3px; }
.cal-chip { display: flex; gap: 5px; align-items: baseline; padding: 2px 6px; border-radius: 6px; border: 1px solid transparent; font-size: 10.5px; font-weight: 600; overflow: hidden; }
.cal-chip:hover { filter: brightness(.97); }
.cal-chip-time { font-weight: 700; flex: none; }
.cal-chip-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.cal-more { padding-inline-start: 6px; font-size: 10px; font-weight: 700; color: var(--adm-muted); }

@media (max-width: 720px) {
  .cal-scroll { max-height: 60vh; }
  .cal-grid { min-width: 700px; }
  /* A single day column should fit the phone, not inherit the week grid's width. */
  .cal-grid.is-day { min-width: 0; }
  /* A phone column is ~60px wide: time on the first line, the name wrapping over two
     lines, and a chip tall enough to be a comfortable tap target. */
  .cal-event { flex-direction: column; align-items: stretch; gap: 0; padding: 3px 5px; line-height: 1.2; min-height: 46px; }
  .cal-event-time { font-size: 9.5px; opacity: .85; }
  .cal-event-name { display: -webkit-box; width: 100%; font-size: 10.5px; white-space: normal; overflow: hidden; -webkit-line-clamp: 2; -webkit-box-orient: vertical; text-overflow: ellipsis; }
  .cal-event-svc { display: none; }
  .cal-legend-hint { display: none; }
  .cal-month-cell { min-height: 84px; padding: 4px; }
}
</style>
