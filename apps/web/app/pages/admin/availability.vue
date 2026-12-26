<script setup lang="ts">
definePageMeta({ layout: 'admin2', middleware: 'admin-auth', perm: 'MANAGE_WORKING_HOURS' })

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
const { t, locale: adminLocale, errorText } = useAdminI18n()

// Each dashboard page names itself in the browser tab.
useHead({ title: () => `${t('avTitle')} · ${t('brand')}` })
const { can } = useAdminAuth()
const canEdit = computed(() => can('MANAGE_WORKING_HOURS'))

const WEEKDAYS: Record<string, string[]> = {
  ar: ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'],
  en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
}
const DAYS = computed(() => WEEKDAYS[adminLocale.value] ?? WEEKDAYS.en)
const dateLocale = computed(() => (adminLocale.value === 'ar' ? 'ar-EG' : 'en-GB'))

/** A calendar day as the dashboard language writes it; the value stays ISO underneath. */
function dayDate(iso: string): string {
  const [year, month, day] = iso.slice(0, 10).split('-').map(Number)
  if (!year || !month || !day) return iso.slice(0, 10)
  return new Intl.DateTimeFormat(dateLocale.value, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
    .format(new Date(Date.UTC(year, month - 1, day, 12)))
}

/** An instant in clinic time, dashboard language. */
function moment(iso: string): string {
  return new Intl.DateTimeFormat(dateLocale.value, {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'Africa/Cairo',
  }).format(new Date(iso))
}

/** A stored "HH:mm" as 12-hour text. */
function clock(value: string): string {
  const [hour, minute] = value.slice(0, 5).split(':').map(Number)
  if (Number.isNaN(hour)) return value
  return new Intl.DateTimeFormat(dateLocale.value, { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'UTC' })
    .format(new Date(Date.UTC(2026, 0, 1, hour as number, (minute as number) || 0)))
}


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
const newClosed = reactive({ startDate: '', startTime: '', endDate: '', endTime: '', reason: '' })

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
    hours.value = DAYS.value.map((_, index) => h.workingHours.find((row) => row.dayOfWeek === index) ?? {
      id: `new-${index}`, dayOfWeek: index, isOpen: index !== 5, openTime: '14:00', closeTime: '22:00',
    })
    breaks.value = b.breaks
    holidays.value = hol.holidays
    closed.value = c.closedPeriods
    settings.value = s.settings
  } catch (err) {
    error.value = errorText(err)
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
    error.value = errorText(err)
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
    error.value = errorText(err)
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
    error.value = errorText(err)
  }
}

async function removeHoliday(id: string) {
  await api.del(`/admin/availability/holidays/${id}`)
  await load()
}

async function addClosed() {
  if (!newClosed.startDate || !newClosed.startTime || !newClosed.endDate || !newClosed.endTime) {
    error.value = t('avClosureNeeds')
    return
  }
  try {
    await api.post('/admin/availability/closed-periods', {
      startsAt: new Date(`${newClosed.startDate}T${newClosed.startTime}:00+02:00`).toISOString(),
      endsAt: new Date(`${newClosed.endDate}T${newClosed.endTime}:00+02:00`).toISOString(),
      reason: newClosed.reason || null,
    })
    newClosed.startDate = ''
    newClosed.startTime = ''
    newClosed.endDate = ''
    newClosed.endTime = ''
    newClosed.reason = ''
    await load()
  } catch (err) {
    error.value = errorText(err)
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
    error.value = errorText(err)
  }
}

onMounted(load)
</script>

<template>
  <div class="space-y-6">
    <header class="adm-page-head">
      <h1 class="adm-page-title">{{ t('avTitle') }}</h1>
      <p class="adm-page-sub">{{ t('avSub') }}</p>
    </header>

    <p v-if="error" class="adm-alert adm-alert--error mb-3">{{ error }}</p>
    <p v-if="notice" class="adm-alert adm-alert--ok mb-3">{{ notice }}</p>
    <AdminSkeleton v-if="loading" variant="cards" :rows="7" />

    <template v-else>
      <section class="adm-card p-4">
        <h2 class="mb-3 font-bold">{{ t('avHours') }}</h2>
        <div class="av-days">
          <div v-for="day in hours" :key="day.dayOfWeek" class="av-day" :class="{ 'is-closed': !day.isOpen }">
            <label class="av-day__head">
              <input v-model="day.isOpen" type="checkbox" :disabled="!canEdit">
              <span>{{ DAYS[day.dayOfWeek] }}</span>
            </label>
            <div class="av-day__times">
              <span class="av-day__to">{{ t('avFrom') }}</span>
              <AdminTimeField v-model="day.openTime" class="!w-[104px]" :label="t('avOpens')" :disabled="!canEdit || !day.isOpen" />
              <span class="av-day__to">{{ t('avTo') }}</span>
              <AdminTimeField v-model="day.closeTime" class="!w-[104px]" :label="t('avCloses')" :disabled="!canEdit || !day.isOpen" />
              <button v-if="canEdit" class="adm-btn !px-2.5 !py-1 text-xs av-day__save" @click="saveDay(day)">{{ t('avSave') }}</button>
            </div>
          </div>
        </div>
      </section>

      <section class="adm-card p-4">
        <h2 class="mb-3 font-bold">{{ t('avBreaks') }}</h2>
        <ul class="mb-3 space-y-1 text-sm">
          <li v-for="row in breaks" :key="row.id" class="flex items-center gap-2">
            <span class="font-semibold">{{ DAYS[row.dayOfWeek] }}</span>
            <span>{{ clock(row.startTime) }} – {{ clock(row.endTime) }}</span>
            <span v-if="row.label" class="adm-muted">· {{ row.label }}</span>
            <button v-if="canEdit" class="adm-btn adm-btn--danger ms-auto !px-2 !py-0.5 text-xs" @click="removeBreak(row.id)">{{ t('avRemove') }}</button>
          </li>
          <li v-if="breaks.length === 0" class="adm-muted">{{ t('avNoBreaks') }}</li>
        </ul>
        <div v-if="canEdit" class="flex flex-wrap items-end gap-2">
          <select v-model="newBreak.dayOfWeek" class="adm-input !w-36">
            <option v-for="(day, index) in DAYS" :key="day" :value="index">{{ day }}</option>
          </select>
          <AdminTimeField v-model="newBreak.startTime" class="!w-32" :label="t('avBreakFrom')" />
          <AdminTimeField v-model="newBreak.endTime" class="!w-32" :label="t('avBreakTo')" />
          <input v-model="newBreak.label" class="adm-input !w-40" :placeholder="t('avLabelOptional')">
          <button class="adm-btn adm-btn--primary" @click="addBreak">{{ t('avAddBreak') }}</button>
        </div>
      </section>

      <section class="adm-card p-4">
        <h2 class="mb-3 font-bold">{{ t('avHolidays') }}</h2>
        <ul class="mb-3 space-y-1 text-sm">
          <li v-for="row in holidays" :key="row.id" class="flex items-center gap-2">
            <span class="font-semibold">{{ dayDate(row.date) }}</span>
            <span>{{ row.nameEn }}</span>
            <button v-if="canEdit" class="adm-btn adm-btn--danger ms-auto !px-2 !py-0.5 text-xs" @click="removeHoliday(row.id)">{{ t('avRemove') }}</button>
          </li>
          <li v-if="holidays.length === 0" class="adm-muted">{{ t('avNoHolidays') }}</li>
        </ul>
        <div v-if="canEdit" class="flex flex-wrap items-end gap-2">
          <AdminDateField v-model="newHoliday.date" class="!w-48" :label="t('avHolidayDate')" :placeholder="t('avPickDate')" />
          <input v-model="newHoliday.nameAr" class="adm-input !w-40" :placeholder="t('avNameAr')">
          <input v-model="newHoliday.nameEn" class="adm-input !w-40" :placeholder="t('avNameEn')">
          <button class="adm-btn adm-btn--primary" @click="addHoliday">{{ t('avAddHoliday') }}</button>
        </div>
      </section>

      <section class="adm-card p-4">
        <h2 class="mb-3 font-bold">{{ t('avClosures') }}</h2>
        <ul class="mb-3 space-y-1 text-sm">
          <li v-for="row in closed" :key="row.id" class="flex items-center gap-2">
            <span class="font-semibold">{{ moment(row.startsAt) }}</span>
            <span>← {{ moment(row.endsAt) }}</span>
            <span v-if="row.reason" class="adm-muted">· {{ row.reason }}</span>
            <button v-if="canEdit" class="adm-btn adm-btn--danger ms-auto !px-2 !py-0.5 text-xs" @click="removeClosed(row.id)">{{ t('avRemove') }}</button>
          </li>
          <li v-if="closed.length === 0" class="adm-muted">{{ t('avNoClosures') }}</li>
        </ul>
        <div v-if="canEdit" class="flex flex-wrap items-end gap-2">
          <div class="flex flex-wrap items-end gap-2 rounded-xl border adm-line-soft p-2">
            <AdminDateField v-model="newClosed.startDate" class="!w-44" :label="t('avFrom')" :placeholder="t('avPickDate')" />
            <AdminTimeField v-model="newClosed.startTime" class="!w-32" :label="t('avTime')" />
            <span class="adm-page-sub">{{ t('avTo') }}</span>
            <AdminDateField v-model="newClosed.endDate" class="!w-44" :label="t('avTo')" :placeholder="t('avPickDate')" />
            <AdminTimeField v-model="newClosed.endTime" class="!w-32" :label="t('avTime')" />
          </div>
          <input v-model="newClosed.reason" class="adm-input !w-48" :placeholder="t('avReason')">
          <button class="adm-btn adm-btn--primary" @click="addClosed">{{ t('avAddClosure') }}</button>
        </div>
      </section>

      <section v-if="settings" class="adm-card p-4">
        <h2 class="mb-3 font-bold">{{ t('avRules') }}</h2>
        <div class="grid grid-cols-1 gap-3 md:grid-cols-3">
          <div>
            <label class="adm-label">{{ t('avSlotStep') }}</label>
            <input v-model="settings.slotStepMinutes" class="adm-input" type="number" min="5" step="5">
          </div>
          <div>
            <label class="adm-label">{{ t('avLeadTime') }}</label>
            <input v-model="settings.minLeadMinutes" class="adm-input" type="number" min="0" step="15">
          </div>
          <div>
            <label class="adm-label">{{ t('avDaysAhead') }}</label>
            <input v-model="settings.maxAdvanceDays" class="adm-input" type="number" min="1">
          </div>
        </div>
        <button v-if="can('MANAGE_SETTINGS')" class="adm-btn adm-btn--primary mt-3" @click="saveSettings">{{ t('avSaveRules') }}</button>
      </section>
    </template>
  </div>
</template>
