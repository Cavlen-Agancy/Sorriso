<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin-auth' })

interface AppointmentDto {
  id: string
  reference: string
  status: string
  startsAt: string
  endsAt: string
  serviceNameEn: string
  serviceNameAr: string
  patient: { fullName: string; phone: string }
}

const api = useApi()
const { locale } = useI18n()

const view = ref<'month' | 'week' | 'day'>('month')
const cursor = ref(new Date())
const appointments = ref<AppointmentDto[]>([])
const loading = ref(false)
const error = ref('')

const tz = 'Africa/Cairo'

function isoDate(date: Date): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(date)
}

function addDays(date: Date, days: number): Date {
  const next = new Date(date)
  next.setDate(next.getDate() + days)
  return next
}

function startOfWeek(date: Date): Date {
  const day = date.getDay()
  return addDays(date, -day)
}

const range = computed(() => {
  if (view.value === 'day') return { from: isoDate(cursor.value), to: isoDate(cursor.value) }
  if (view.value === 'week') {
    const start = startOfWeek(cursor.value)
    return { from: isoDate(start), to: isoDate(addDays(start, 6)) }
  }
  const first = new Date(cursor.value.getFullYear(), cursor.value.getMonth(), 1)
  const last = new Date(cursor.value.getFullYear(), cursor.value.getMonth() + 1, 0)
  return { from: isoDate(startOfWeek(first)), to: isoDate(addDays(startOfWeek(last), 6)) }
})

async function load() {
  loading.value = true
  error.value = ''
  try {
    const result = await api.get<{ appointments: AppointmentDto[] }>('/admin/appointments/calendar', range.value)
    appointments.value = result.appointments
  } catch (err) {
    error.value = (err as Error).message
  } finally {
    loading.value = false
  }
}

watch([view, cursor], load, { deep: true })
onMounted(load)

const days = computed(() => {
  if (view.value === 'day') return [isoDate(cursor.value)]
  const start = new Date(`${range.value.from}T12:00:00Z`)
  const end = new Date(`${range.value.to}T12:00:00Z`)
  const list: string[] = []
  for (let d = start; d <= end; d = addDays(d, 1)) list.push(d.toISOString().slice(0, 10))
  return list
})

function byDay(day: string) {
  return appointments.value
    .filter((a) => new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(a.startsAt)) === day)
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt))
}

function time(iso: string) {
  return new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(iso))
}

const statusTone: Record<string, string> = {
  PENDING: 'bg-yellow text-ink',
  CONFIRMED: 'bg-[#D8F0E0] text-[#14532d]',
  COMPLETED: 'bg-[#DCEAF2] text-[#123A52]',
  CANCELLED: 'bg-[#FBE0DD] text-[#8a1c14]',
  REJECTED: 'bg-[#FBE0DD] text-[#8a1c14]',
  NO_SHOW: 'bg-[#EEE6D8] text-[#5b4a2f]',
}

function shift(step: number) {
  if (view.value === 'day') cursor.value = addDays(cursor.value, step)
  else if (view.value === 'week') cursor.value = addDays(cursor.value, step * 7)
  else cursor.value = new Date(cursor.value.getFullYear(), cursor.value.getMonth() + step, 1)
}

const title = computed(() =>
  new Intl.DateTimeFormat(locale.value === 'ar' ? 'ar-EG' : 'en-GB', {
    month: 'long',
    year: 'numeric',
    day: view.value === 'day' ? 'numeric' : undefined,
    timeZone: tz,
  }).format(cursor.value),
)
</script>

<template>
  <div>
    <header class="mb-5 flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 class="text-2xl font-bold">Calendar</h1>
        <p class="text-sm text-ink-muted">{{ title }}</p>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <button class="adm-btn" @click="shift(-1)">‹</button>
        <button class="adm-btn" @click="cursor = new Date()">Today</button>
        <button class="adm-btn" @click="shift(1)">›</button>
        <select v-model="view" class="adm-input !w-auto">
          <option value="month">Month</option>
          <option value="week">Week</option>
          <option value="day">Day</option>
        </select>
      </div>
    </header>

    <p v-if="error" class="mb-3 rounded border border-[#f0c9c6] bg-[#FDECEA] p-3 text-sm text-[#8a1c14]">{{ error }}</p>
    <p v-if="loading" class="mb-3 text-sm text-ink-muted">Loading…</p>

    <div class="adm-card overflow-x-auto p-3">
      <div class="grid min-w-[720px] gap-2" :class="view === 'day' ? 'grid-cols-1' : 'grid-cols-7'">
        <div v-for="day in days" :key="day" class="min-h-[120px] rounded border border-line p-2">
          <p class="mb-2 text-xs font-bold text-ink-muted">
            {{ new Date(`${day}T12:00:00Z`).toLocaleDateString(locale === 'ar' ? 'ar-EG' : 'en-GB', { weekday: 'short', day: 'numeric' }) }}
          </p>
          <ul class="space-y-1">
            <li v-for="item in byDay(day)" :key="item.id">
              <NuxtLink
                :to="`/admin/appointments?focus=${item.id}`"
                class="block rounded px-1.5 py-1 text-[11px] font-semibold hover:opacity-80"
                :class="statusTone[item.status]"
              >
                {{ time(item.startsAt) }} · {{ item.patient.fullName }}
              </NuxtLink>
            </li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</template>
