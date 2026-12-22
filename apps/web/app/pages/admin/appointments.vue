<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin-auth' })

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
  internalNotes: string | null
  cancellationReason: string | null
  createdAt: string
  createdBy: { id: string; fullName: string } | null
}

interface HistoryRow {
  id: string
  action: string
  previous: Record<string, unknown> | null
  next: Record<string, unknown> | null
  reason: string | null
  createdAt: string
  changedBy: { id: string; fullName: string } | null
}

interface ServiceDto { id: string; nameAr: string; nameEn: string; durationMinutes: number }

const api = useApi()
const { locale } = useI18n()
const { can } = useAdminAuth()
const route = useRoute()

const items = ref<AppointmentDto[]>([])
const total = ref(0)
const page = ref(1)
const pageSize = 20
const loading = ref(false)
const error = ref('')
const services = ref<ServiceDto[]>([])

const filters = reactive({
  q: typeof route.query.q === 'string' ? route.query.q : '',
  status: typeof route.query.status === 'string' ? route.query.status : '',
  serviceId: typeof route.query.serviceId === 'string' ? route.query.serviceId : '',
  from: typeof route.query.from === 'string' ? route.query.from : '',
  to: typeof route.query.to === 'string' ? route.query.to : '',
})

const selected = ref<(AppointmentDto & { history: HistoryRow[] }) | null>(null)
const detailLoading = ref(false)
const actionError = ref('')
const busy = ref(false)

const editDate = ref('')
const editTime = ref('')
const editServiceId = ref('')
const editNotes = ref('')
const editReason = ref('')

const STATUSES = ['PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED', 'REJECTED', 'NO_SHOW']

const statusTone: Record<string, string> = {
  PENDING: 'bg-yellow text-ink',
  CONFIRMED: 'bg-[#D8F0E0] text-[#14532d]',
  COMPLETED: 'bg-[#DCEAF2] text-[#123A52]',
  CANCELLED: 'bg-[#FBE0DD] text-[#8a1c14]',
  REJECTED: 'bg-[#FBE0DD] text-[#8a1c14]',
  NO_SHOW: 'bg-[#EEE6D8] text-[#5b4a2f]',
}

function fmt(iso: string) {
  return new Intl.DateTimeFormat(locale.value === 'ar' ? 'ar-EG' : 'en-GB', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Africa/Cairo',
  }).format(new Date(iso))
}

function toClinicDate(iso: string) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(iso))
}

function toClinicTime(iso: string) {
  return new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Cairo', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(iso))
}

async function load() {
  loading.value = true
  error.value = ''
  try {
    const result = await api.get<{ items: AppointmentDto[]; total: number }>('/admin/appointments', {
      page: page.value,
      pageSize,
      q: filters.q || undefined,
      status: filters.status || undefined,
      serviceId: filters.serviceId || undefined,
      from: filters.from || undefined,
      to: filters.to || undefined,
    })
    items.value = result.items
    total.value = result.total
  } catch (err) {
    error.value = (err as Error).message
  } finally {
    loading.value = false
  }
}

async function loadServices() {
  try {
    const result = await api.get<{ services: ServiceDto[] }>('/admin/services', { includeInactive: true })
    services.value = result.services
  } catch {
    services.value = []
  }
}

function applyFilters() {
  page.value = 1
  void load()
}

function clearFilters() {
  filters.q = ''
  filters.status = ''
  filters.serviceId = ''
  filters.from = ''
  filters.to = ''
  applyFilters()
}

async function openDetail(id: string) {
  detailLoading.value = true
  actionError.value = ''
  try {
    const result = await api.get<{ appointment: AppointmentDto & { history: HistoryRow[] } }>(`/admin/appointments/${id}`)
    selected.value = result.appointment
    editDate.value = toClinicDate(result.appointment.startsAt)
    editTime.value = toClinicTime(result.appointment.startsAt)
    editServiceId.value = result.appointment.serviceId
    editNotes.value = result.appointment.internalNotes ?? ''
    editReason.value = ''
  } catch (err) {
    actionError.value = (err as Error).message
  } finally {
    detailLoading.value = false
  }
}

async function changeStatus(status: string) {
  if (!selected.value) return
  busy.value = true
  actionError.value = ''
  try {
    await api.post(`/admin/appointments/${selected.value.id}/status`, { status, reason: editReason.value || undefined })
    await openDetail(selected.value.id)
    await load()
  } catch (err) {
    actionError.value = (err as Error).message
  } finally {
    busy.value = false
  }
}

async function saveChanges() {
  if (!selected.value) return
  busy.value = true
  actionError.value = ''
  try {
    const startsAt = new Date(`${editDate.value}T${editTime.value}:00+02:00`).toISOString()
    await api.patch(`/admin/appointments/${selected.value.id}`, {
      startsAt,
      serviceId: editServiceId.value !== selected.value.serviceId ? editServiceId.value : undefined,
      internalNotes: editNotes.value,
      reason: editReason.value || undefined,
    })
    await openDetail(selected.value.id)
    await load()
  } catch (err) {
    actionError.value = (err as Error).message
  } finally {
    busy.value = false
  }
}

onMounted(async () => {
  await Promise.all([load(), loadServices()])
  const focus = route.query.focus
  if (typeof focus === 'string') await openDetail(focus)
})
</script>

<template>
  <div>
    <header class="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 class="text-2xl font-bold">Appointments</h1>
        <p class="text-sm text-ink-muted">{{ total }} total</p>
      </div>
    </header>

    <form class="adm-card mb-4 grid grid-cols-1 gap-3 p-4 md:grid-cols-6" @submit.prevent="applyFilters">
      <div class="md:col-span-2">
        <label class="adm-label" for="q">Search</label>
        <input id="q" v-model="filters.q" class="adm-input" placeholder="Name, phone or reference">
      </div>
      <div>
        <label class="adm-label" for="status">Status</label>
        <select id="status" v-model="filters.status" class="adm-input">
          <option value="">Any</option>
          <option v-for="s in STATUSES" :key="s" :value="s">{{ s }}</option>
        </select>
      </div>
      <div>
        <label class="adm-label" for="service">Service</label>
        <select id="service" v-model="filters.serviceId" class="adm-input">
          <option value="">Any</option>
          <option v-for="s in services" :key="s.id" :value="s.id">{{ locale === 'ar' ? s.nameAr : s.nameEn }}</option>
        </select>
      </div>
      <div>
        <label class="adm-label" for="from">From</label>
        <input id="from" v-model="filters.from" class="adm-input" type="date">
      </div>
      <div>
        <label class="adm-label" for="to">To</label>
        <input id="to" v-model="filters.to" class="adm-input" type="date">
      </div>
      <div class="flex items-end gap-2 md:col-span-6">
        <button class="adm-btn adm-btn--primary" type="submit">Apply</button>
        <button class="adm-btn" type="button" @click="clearFilters">Clear</button>
      </div>
    </form>

    <p v-if="error" class="mb-3 rounded border border-[#f0c9c6] bg-[#FDECEA] p-3 text-sm text-[#8a1c14]">{{ error }}</p>

    <div class="adm-card overflow-x-auto">
      <p v-if="loading" class="p-6 text-sm text-ink-muted">Loading…</p>
      <p v-else-if="items.length === 0" class="p-8 text-center text-sm text-ink-muted">No appointments match these filters.</p>
      <table v-else class="adm-table">
        <thead>
          <tr><th>Reference</th><th>Patient</th><th>Service</th><th>When</th><th>Status</th><th /></tr>
        </thead>
        <tbody>
          <tr v-for="item in items" :key="item.id">
            <td class="font-mono text-xs">{{ item.reference }}</td>
            <td>
              <p class="font-semibold">{{ item.patient.fullName }}</p>
              <p class="text-xs text-ink-muted" dir="ltr">{{ item.patient.phone }}</p>
            </td>
            <td>{{ locale === 'ar' ? item.serviceNameAr : item.serviceNameEn }}</td>
            <td class="whitespace-nowrap">{{ fmt(item.startsAt) }}</td>
            <td><span class="adm-badge" :class="statusTone[item.status]">{{ item.status }}</span></td>
            <td class="text-end">
              <button class="adm-btn !px-2.5 !py-1 text-xs" @click="openDetail(item.id)">Open</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="mt-4 flex items-center justify-between text-sm">
      <span class="text-ink-muted">Page {{ page }} of {{ Math.max(1, Math.ceil(total / pageSize)) }}</span>
      <div class="flex gap-2">
        <button class="adm-btn" :disabled="page === 1" @click="page -= 1; load()">Previous</button>
        <button class="adm-btn" :disabled="page * pageSize >= total" @click="page += 1; load()">Next</button>
      </div>
    </div>

    <!-- detail panel -->
    <div v-if="selected || detailLoading" class="fixed inset-0 z-50 flex justify-end bg-ink/40" @click.self="selected = null">
      <div class="h-full w-full max-w-[560px] overflow-y-auto bg-paper p-5 shadow-2xl">
        <p v-if="detailLoading" class="text-sm text-ink-muted">Loading…</p>
        <template v-else-if="selected">
          <div class="mb-4 flex items-start justify-between gap-3">
            <div>
              <p class="font-mono text-xs text-ink-muted">{{ selected.reference }}</p>
              <h2 class="text-xl font-bold">{{ selected.patient.fullName }}</h2>
              <p class="text-sm text-ink-muted" dir="ltr">{{ selected.patient.phone }}</p>
              <p v-if="selected.patient.email" class="text-sm text-ink-muted" dir="ltr">{{ selected.patient.email }}</p>
            </div>
            <button class="adm-btn !px-2 !py-1" @click="selected = null">Close</button>
          </div>

          <div class="mb-4 flex flex-wrap gap-2">
            <span class="adm-badge" :class="statusTone[selected.status]">{{ selected.status }}</span>
            <span class="adm-badge bg-sand">{{ locale === 'ar' ? selected.serviceNameAr : selected.serviceNameEn }}</span>
            <span class="adm-badge bg-sand">{{ selected.serviceDurationMinutes }} min</span>
          </div>

          <p v-if="actionError" class="mb-3 rounded border border-[#f0c9c6] bg-[#FDECEA] p-2 text-sm text-[#8a1c14]">{{ actionError }}</p>

          <div class="mb-4 flex flex-wrap gap-2">
            <button v-if="can('UPDATE_APPOINTMENTS') && selected.status === 'PENDING'" class="adm-btn adm-btn--primary" :disabled="busy" @click="changeStatus('CONFIRMED')">Confirm</button>
            <button v-if="can('CANCEL_APPOINTMENTS') && selected.status === 'PENDING'" class="adm-btn adm-btn--danger" :disabled="busy" @click="changeStatus('REJECTED')">Reject</button>
            <button v-if="can('UPDATE_APPOINTMENTS') && selected.status === 'CONFIRMED'" class="adm-btn" :disabled="busy" @click="changeStatus('COMPLETED')">Mark completed</button>
            <button v-if="can('UPDATE_APPOINTMENTS') && selected.status === 'CONFIRMED'" class="adm-btn" :disabled="busy" @click="changeStatus('NO_SHOW')">No-show</button>
            <button v-if="can('CANCEL_APPOINTMENTS') && ['PENDING','CONFIRMED'].includes(selected.status)" class="adm-btn adm-btn--danger" :disabled="busy" @click="changeStatus('CANCELLED')">Cancel</button>
          </div>

          <section v-if="can('UPDATE_APPOINTMENTS')" class="adm-card mb-4 p-4">
            <h3 class="mb-3 font-bold">Change date, time or service</h3>
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="adm-label" for="d">Date</label>
                <input id="d" v-model="editDate" class="adm-input" type="date">
              </div>
              <div>
                <label class="adm-label" for="t">Time</label>
                <input id="t" v-model="editTime" class="adm-input" type="time" step="900">
              </div>
              <div class="col-span-2">
                <label class="adm-label" for="sv">Service</label>
                <select id="sv" v-model="editServiceId" class="adm-input">
                  <option v-for="s in services" :key="s.id" :value="s.id">{{ locale === 'ar' ? s.nameAr : s.nameEn }} · {{ s.durationMinutes }} min</option>
                </select>
              </div>
              <div class="col-span-2">
                <label class="adm-label" for="notes">Internal notes</label>
                <textarea id="notes" v-model="editNotes" class="adm-input" rows="3" />
              </div>
              <div class="col-span-2">
                <label class="adm-label" for="reason">Reason (optional)</label>
                <input id="reason" v-model="editReason" class="adm-input">
              </div>
            </div>
            <button class="adm-btn adm-btn--primary mt-3" :disabled="busy" @click="saveChanges">Save changes</button>
          </section>

          <section class="adm-card p-4">
            <h3 class="mb-3 font-bold">History</h3>
            <p v-if="selected.history.length === 0" class="text-sm text-ink-muted">No history yet.</p>
            <ul v-else class="space-y-3 text-sm">
              <li v-for="row in selected.history" :key="row.id" class="border-b border-line pb-2 last:border-0">
                <p class="font-semibold">{{ row.action }}</p>
                <p class="text-xs text-ink-muted">
                  {{ new Date(row.createdAt).toLocaleString() }}
                  <template v-if="row.changedBy"> · {{ row.changedBy.fullName }}</template>
                  <template v-if="row.reason"> · {{ row.reason }}</template>
                </p>
              </li>
            </ul>
          </section>
        </template>
      </div>
    </div>
  </div>
</template>
