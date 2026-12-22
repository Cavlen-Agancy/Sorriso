<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin-auth' })

interface WorkingHours { id: string; dayOfWeek: number; isOpen: boolean; openTime: string; closeTime: string }
interface BreakPeriod { id: string; dayOfWeek: number; startTime: string; endTime: string; label: string | null }
interface Holiday { id: string; date: string; nameAr: string; nameEn: string }
interface ClosedPeriod { id: string; startsAt: string; endsAt: string; reason: string | null }
interface Settings {
  slotStepMinutes: number
  minLeadMinutes: number
  maxAdvanceDays: number
  clinicPhone: string
  clinicEmail: string
  clinicAddressAr: string
  clinicAddressEn: string
  whatsappNumber: string
}

const api = useApi()
const { can } = useAdminAuth()
const canEdit = computed(() => can('MANAGE_WORKING_HOURS'))

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

const hours = ref<WorkingHours[]>([])
const breaks = ref<BreakPeriod[]>([])
const holidays = ref<Holiday[]>([])
const closed = ref<ClosedPeriod[]>([])
const settings = ref<Settings | null>(null)
const loading = ref(true)
const error = ref('')
const notice = ref('')

const newBreak = reactive({ dayOfWeek: 1, startTime: '16:00', endTime: '16:30', label: '' })
const newHoliday = reactive({ date: '', nameAr: '', nameEn: '' })
const newClosed = reactive({ startsAt: '', endsAt: '', reason: '' })

async function load() {
  loading.value = true
  error.value = ''
  try {
    const [h, b, hol, c, s] = await Promise.all([
      api.get<{ workingHours: WorkingHours[] }>('/admin/availability/working-hours'),
      api.get<{ breaks: BreakPeriod[] }>('/admin/availability/breaks'),
      api.get<{ holidays: Holiday[] }>('/admin/availability/holidays'),
      api.get<{ closedPeriods: ClosedPeriod[] }>('/admin/availability/closed-periods'),
      api.get<{ settings: Settings }>('/admin/availability/settings'),
    ])
    hours.value = DAYS.map((_, index) => h.workingHours.find((row) => row.dayOfWeek === index) ?? {
      id: `new-${index}`, dayOfWeek: index, isOpen: index !== 5, openTime: '14:00', closeTime: '22:00',
    })
    breaks.value = b.breaks
    holidays.value = hol.holidays
    closed.value = c.closedPeriods
    settings.value = s.settings
  } catch (err) {
    error.value = (err as Error).message
  } finally {
    loading.value = false
  }
}

async function saveDay(day: WorkingHours) {
  try {
    await api.put('/admin/availability/working-hours', {
      dayOfWeek: day.dayOfWeek,
      isOpen: day.isOpen,
      openTime: day.openTime,
      closeTime: day.closeTime,
    })
    notice.value = 'Saved'
    await load()
  } catch (err) {
    error.value = (err as Error).message
  }
}

async function addBreak() {
  try {
    await api.post('/admin/availability/breaks', {
      dayOfWeek: Number(newBreak.dayOfWeek),
      startTime: newBreak.startTime,
      endTime: newBreak.endTime,
      label: newBreak.label || null,
    })
    await load()
  } catch (err) {
    error.value = (err as Error).message
  }
}

async function removeBreak(id: string) {
  await api.del(`/admin/availability/breaks/${id}`)
  await load()
}

async function addHoliday() {
  try {
    await api.post('/admin/availability/holidays', { ...newHoliday })
    newHoliday.date = ''
    newHoliday.nameAr = ''
    newHoliday.nameEn = ''
    await load()
  } catch (err) {
    error.value = (err as Error).message
  }
}

async function removeHoliday(id: string) {
  await api.del(`/admin/availability/holidays/${id}`)
  await load()
}

async function addClosed() {
  try {
    await api.post('/admin/availability/closed-periods', {
      startsAt: new Date(`${newClosed.startsAt}:00+02:00`).toISOString(),
      endsAt: new Date(`${newClosed.endsAt}:00+02:00`).toISOString(),
      reason: newClosed.reason || null,
    })
    newClosed.startsAt = ''
    newClosed.endsAt = ''
    newClosed.reason = ''
    await load()
  } catch (err) {
    error.value = (err as Error).message
  }
}

async function removeClosed(id: string) {
  await api.del(`/admin/availability/closed-periods/${id}`)
  await load()
}

async function saveSettings() {
  if (!settings.value) return
  try {
    const result = await api.put<{ settings: Settings }>('/admin/availability/settings', settings.value)
    settings.value = result.settings
    notice.value = 'Settings saved'
  } catch (err) {
    error.value = (err as Error).message
  }
}

onMounted(load)
</script>

<template>
  <div class="space-y-6">
    <header>
      <h1 class="text-2xl font-bold">Working hours &amp; availability</h1>
      <p class="text-sm text-ink-muted">These rules drive the slots the website offers. Times are clinic time (Africa/Cairo).</p>
    </header>

    <p v-if="error" class="rounded border border-[#f0c9c6] bg-[#FDECEA] p-3 text-sm text-[#8a1c14]">{{ error }}</p>
    <p v-if="notice" class="rounded border border-[#cfe6d8] bg-[#E7F5EC] p-3 text-sm text-[#14532d]">{{ notice }}</p>
    <p v-if="loading" class="text-sm text-ink-muted">Loading…</p>

    <template v-else>
      <section class="adm-card p-4">
        <h2 class="mb-3 font-bold">Opening hours</h2>
        <div class="space-y-2">
          <div v-for="day in hours" :key="day.dayOfWeek" class="flex flex-wrap items-center gap-3 border-b border-line pb-2 last:border-0">
            <label class="flex w-32 items-center gap-2 text-sm font-semibold">
              <input v-model="day.isOpen" type="checkbox" :disabled="!canEdit"> {{ DAYS[day.dayOfWeek] }}
            </label>
            <input v-model="day.openTime" class="adm-input !w-28" type="time" :disabled="!canEdit || !day.isOpen">
            <span class="text-sm text-ink-muted">to</span>
            <input v-model="day.closeTime" class="adm-input !w-28" type="time" :disabled="!canEdit || !day.isOpen">
            <button v-if="canEdit" class="adm-btn !px-2.5 !py-1 text-xs" @click="saveDay(day)">Save</button>
          </div>
        </div>
      </section>

      <section class="adm-card p-4">
        <h2 class="mb-3 font-bold">Break periods</h2>
        <ul class="mb-3 space-y-1 text-sm">
          <li v-for="row in breaks" :key="row.id" class="flex items-center gap-2">
            <span class="font-semibold">{{ DAYS[row.dayOfWeek] }}</span>
            <span>{{ row.startTime }}–{{ row.endTime }}</span>
            <span v-if="row.label" class="text-ink-muted">· {{ row.label }}</span>
            <button v-if="canEdit" class="adm-btn adm-btn--danger ms-auto !px-2 !py-0.5 text-xs" @click="removeBreak(row.id)">Remove</button>
          </li>
          <li v-if="breaks.length === 0" class="text-ink-muted">No breaks configured.</li>
        </ul>
        <div v-if="canEdit" class="flex flex-wrap items-end gap-2">
          <select v-model="newBreak.dayOfWeek" class="adm-input !w-36">
            <option v-for="(day, index) in DAYS" :key="day" :value="index">{{ day }}</option>
          </select>
          <input v-model="newBreak.startTime" class="adm-input !w-28" type="time">
          <input v-model="newBreak.endTime" class="adm-input !w-28" type="time">
          <input v-model="newBreak.label" class="adm-input !w-40" placeholder="Label (optional)">
          <button class="adm-btn adm-btn--primary" @click="addBreak">Add break</button>
        </div>
      </section>

      <section class="adm-card p-4">
        <h2 class="mb-3 font-bold">Holidays</h2>
        <ul class="mb-3 space-y-1 text-sm">
          <li v-for="row in holidays" :key="row.id" class="flex items-center gap-2">
            <span class="font-semibold">{{ row.date.slice(0, 10) }}</span>
            <span>{{ row.nameEn }}</span>
            <button v-if="canEdit" class="adm-btn adm-btn--danger ms-auto !px-2 !py-0.5 text-xs" @click="removeHoliday(row.id)">Remove</button>
          </li>
          <li v-if="holidays.length === 0" class="text-ink-muted">No holidays configured.</li>
        </ul>
        <div v-if="canEdit" class="flex flex-wrap items-end gap-2">
          <input v-model="newHoliday.date" class="adm-input !w-40" type="date">
          <input v-model="newHoliday.nameAr" class="adm-input !w-40" placeholder="Name (Arabic)">
          <input v-model="newHoliday.nameEn" class="adm-input !w-40" placeholder="Name (English)">
          <button class="adm-btn adm-btn--primary" @click="addHoliday">Add holiday</button>
        </div>
      </section>

      <section class="adm-card p-4">
        <h2 class="mb-3 font-bold">Temporary closures</h2>
        <ul class="mb-3 space-y-1 text-sm">
          <li v-for="row in closed" :key="row.id" class="flex items-center gap-2">
            <span class="font-semibold">{{ new Date(row.startsAt).toLocaleString() }}</span>
            <span>→ {{ new Date(row.endsAt).toLocaleString() }}</span>
            <span v-if="row.reason" class="text-ink-muted">· {{ row.reason }}</span>
            <button v-if="canEdit" class="adm-btn adm-btn--danger ms-auto !px-2 !py-0.5 text-xs" @click="removeClosed(row.id)">Remove</button>
          </li>
          <li v-if="closed.length === 0" class="text-ink-muted">No closures configured.</li>
        </ul>
        <div v-if="canEdit" class="flex flex-wrap items-end gap-2">
          <input v-model="newClosed.startsAt" class="adm-input !w-52" type="datetime-local">
          <input v-model="newClosed.endsAt" class="adm-input !w-52" type="datetime-local">
          <input v-model="newClosed.reason" class="adm-input !w-48" placeholder="Reason">
          <button class="adm-btn adm-btn--primary" @click="addClosed">Add closure</button>
        </div>
      </section>

      <section v-if="settings" class="adm-card p-4">
        <h2 class="mb-3 font-bold">Booking rules</h2>
        <div class="grid grid-cols-1 gap-3 md:grid-cols-3">
          <div>
            <label class="adm-label">Slot step (minutes)</label>
            <input v-model="settings.slotStepMinutes" class="adm-input" type="number" min="5" step="5">
          </div>
          <div>
            <label class="adm-label">Minimum lead time (minutes)</label>
            <input v-model="settings.minLeadMinutes" class="adm-input" type="number" min="0" step="15">
          </div>
          <div>
            <label class="adm-label">Bookable days ahead</label>
            <input v-model="settings.maxAdvanceDays" class="adm-input" type="number" min="1">
          </div>
        </div>
        <button v-if="can('MANAGE_SETTINGS')" class="adm-btn adm-btn--primary mt-3" @click="saveSettings">Save rules</button>
      </section>
    </template>
  </div>
</template>
