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
const { t, locale: adminLocale, formatDate, serviceName, num, errorText } = useAdminI18n()

// Each dashboard page names itself in the browser tab.
useHead({ title: () => `${t('apTitle')} · ${t('brand')}` })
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

/** On phones the filter form is taller than the list, so only search stays out. */
const filtersOpen = ref(false)
const activeFilters = computed(
  () => [filters.status, filters.serviceId, filters.from, filters.to].filter(Boolean).length,
)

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
  PENDING: 'adm-badge--pending',
  CONFIRMED: 'adm-badge--confirmed',
  COMPLETED: 'adm-badge--confirmed',
  CANCELLED: 'adm-badge--cancelled',
  REJECTED: 'adm-badge--cancelled',
  NO_SHOW: 'adm-badge--no_show',
}

const STATUS_KEY: Record<string, string> = {
  PENDING: 'statusPending', CONFIRMED: 'statusConfirmed', COMPLETED: 'statusCompleted',
  CANCELLED: 'statusCancelled', REJECTED: 'statusRejected', NO_SHOW: 'statusNoShow',
}
function statusLabel(status: string) {
  return t((STATUS_KEY[status] ?? 'statusPending') as never)
}

function fmt(iso: string) {
  return formatDate(iso)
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
    error.value = errorText(err)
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
    actionError.value = errorText(err)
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
    actionError.value = errorText(err)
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
    actionError.value = errorText(err)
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
    <header class="adm-page-head items-end">
      <div>
        <h1 class="adm-page-title">{{ t('apTitle') }}</h1>
        <p class="adm-page-sub">{{ num(total) }} {{ t('apTotalWord') }}</p>
      </div>
    </header>

    <form class="adm-card mb-4 grid grid-cols-1 gap-3 p-4 md:grid-cols-6" @submit.prevent="applyFilters">
      <div class="md:col-span-2">
        <label class="adm-label" for="q">{{ t('apSearch') }}</label>
        <input id="q" v-model="filters.q" class="adm-input" :placeholder="t('apSearchHint')">
      </div>
      <div class="ap-filter-toggle-wrap">
        <button
          class="adm-btn ap-filter-toggle"
          type="button"
          :aria-expanded="filtersOpen ? 'true' : 'false'"
          @click="filtersOpen = !filtersOpen"
        >
          {{ t('apFilters') }}
          <span v-if="activeFilters" class="ap-filter-count">{{ num(activeFilters) }}</span>
        </button>
      </div>
      <div class="ap-filters-extra" :class="{ 'is-collapsed': !filtersOpen }">
      <div>
        <label class="adm-label" for="status">{{ t('apStatus') }}</label>
        <select id="status" v-model="filters.status" class="adm-input">
          <option value="">{{ t('apAny') }}</option>
          <option v-for="s in STATUSES" :key="s" :value="s">{{ statusLabel(s) }}</option>
        </select>
      </div>
      <div>
        <label class="adm-label" for="service">{{ t('apService') }}</label>
        <select id="service" v-model="filters.serviceId" class="adm-input">
          <option value="">{{ t('apAny') }}</option>
          <option v-for="s in services" :key="s.id" :value="s.id">{{ serviceName(s) }}</option>
        </select>
      </div>
      <div>
        <label class="adm-label" for="from">{{ t('apFrom') }}</label>
        <AdminDateField input-id="from" v-model="filters.from" :label="t('apFrom')" :placeholder="t('apAnyDate')" />
      </div>
      <div>
        <label class="adm-label" for="to">{{ t('apTo') }}</label>
        <AdminDateField input-id="to" v-model="filters.to" :label="t('apTo')" :placeholder="t('apAnyDate')" />
      </div>
      <div class="flex items-end gap-2 ap-apply">
        <button class="adm-btn adm-btn--primary" type="submit">{{ t('apApply') }}</button>
        <button class="adm-btn" type="button" @click="clearFilters">{{ t('apClear') }}</button>
      </div>
      </div>
    </form>

    <p v-if="error" class="adm-alert adm-alert--error mb-3">{{ error }}</p>

    <div class="adm-card overflow-x-auto">
      <AdminSkeleton v-if="loading" variant="table" :rows="6" :columns="5" />
      <AdminEmpty
        v-else-if="items.length === 0"
        :icon="activeFilters || filters.q ? 'search' : 'calendar'"
        :title="activeFilters || filters.q ? t('apEmptyFiltered') : t('apEmptyTitle')"
        :body="activeFilters || filters.q ? t('apEmptyFilteredBody') : t('apEmptyBody')"
      />
      <table v-else class="adm-table">
        <thead>
          <tr><th>{{ t('colReference') }}</th><th>{{ t('colPatient') }}</th><th>{{ t('colService') }}</th><th>{{ t('colWhen') }}</th><th>{{ t('colStatus') }}</th><th /></tr>
        </thead>
        <tbody>
          <tr v-for="item in items" :key="item.id">
            <td class="font-mono text-xs" :data-label="t('colReference')">{{ item.reference }}</td>
            <td :data-label="t('colPatient')">
              <p class="font-semibold">{{ item.patient.fullName }}</p>
              <p class="text-xs adm-muted" dir="ltr">{{ item.patient.phone }}</p>
            </td>
            <td :data-label="t('colService')">{{ serviceName({ nameAr: item.serviceNameAr, nameEn: item.serviceNameEn }) }}</td>
            <td class="whitespace-nowrap" :data-label="t('colWhen')">{{ fmt(item.startsAt) }}</td>
            <td :data-label="t('colStatus')"><span class="adm-badge" :class="statusTone[item.status]">{{ statusLabel(item.status) }}</span></td>
            <td class="text-end" data-label="">
              <button class="adm-btn !px-2.5 !py-1 text-xs" @click="openDetail(item.id)">{{ t('apOpen') }}</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="mt-4 flex items-center justify-between text-sm">
      <span class="adm-muted">{{ t('apPage') }} {{ num(page) }} {{ t('apOf') }} {{ num(Math.max(1, Math.ceil(total / pageSize))) }}</span>
      <div class="flex gap-2">
        <button class="adm-btn" :disabled="page === 1" @click="page -= 1; load()">{{ t('apPrev') }}</button>
        <button class="adm-btn" :disabled="page * pageSize >= total" @click="page += 1; load()">{{ t('apNext') }}</button>
      </div>
    </div>

    <!-- detail panel -->
    <div v-if="selected || detailLoading" class="adm-modal-backdrop flex justify-end" @click.self="selected = null">
      <div class="adm-modal h-full w-full max-w-[560px] overflow-y-auto rounded-none rounded-s-2xl p-6">
        <p v-if="detailLoading" class="adm-page-sub">{{ t('apLoading') }}</p>
        <template v-else-if="selected">
          <div class="mb-4 flex items-start justify-between gap-3">
            <div>
              <p class="font-mono text-xs adm-muted">{{ selected.reference }}</p>
              <h2 class="text-xl font-bold">{{ selected.patient.fullName }}</h2>
              <p class="adm-page-sub" dir="ltr">{{ selected.patient.phone }}</p>
              <p v-if="selected.patient.email" class="adm-page-sub" dir="ltr">{{ selected.patient.email }}</p>
            </div>
            <button class="adm-btn !px-2 !py-1" @click="selected = null">{{ t('apClose') }}</button>
          </div>

          <div class="mb-4 flex flex-wrap gap-2">
            <span class="adm-badge" :class="statusTone[selected.status]">{{ statusLabel(selected.status) }}</span>
            <span class="adm-badge adm-tint">{{ serviceName({ nameAr: selected.serviceNameAr, nameEn: selected.serviceNameEn }) }}</span>
            <span class="adm-badge adm-tint">{{ selected.serviceDurationMinutes }} {{ t('apMin') }}</span>
          </div>

          <p v-if="actionError" class="adm-alert adm-alert--error mb-3">{{ actionError }}</p>

          <div class="mb-4 flex flex-wrap gap-2">
            <button v-if="can('UPDATE_APPOINTMENTS') && selected.status === 'PENDING'" class="adm-btn adm-btn--primary" :disabled="busy" @click="changeStatus('CONFIRMED')">{{ t('apConfirm') }}</button>
            <button v-if="can('CANCEL_APPOINTMENTS') && selected.status === 'PENDING'" class="adm-btn adm-btn--danger" :disabled="busy" @click="changeStatus('REJECTED')">{{ t('apReject') }}</button>
            <button v-if="can('UPDATE_APPOINTMENTS') && selected.status === 'CONFIRMED'" class="adm-btn" :disabled="busy" @click="changeStatus('COMPLETED')">{{ t('apComplete') }}</button>
            <button v-if="can('UPDATE_APPOINTMENTS') && selected.status === 'CONFIRMED'" class="adm-btn" :disabled="busy" @click="changeStatus('NO_SHOW')">{{ t('apNoShow') }}</button>
            <button v-if="can('CANCEL_APPOINTMENTS') && ['PENDING','CONFIRMED'].includes(selected.status)" class="adm-btn adm-btn--danger" :disabled="busy" @click="changeStatus('CANCELLED')">{{ t('apCancel') }}</button>
          </div>

          <section v-if="can('UPDATE_APPOINTMENTS')" class="adm-card mb-4 p-4">
            <h3 class="mb-3 font-bold">{{ t('apChangeTitle') }}</h3>
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="adm-label" for="d">{{ t('apDate') }} *</label>
                <AdminDateField input-id="d" v-model="editDate" :label="t('apDate')" />
              </div>
              <div>
                <label class="adm-label" for="t">{{ t('apTime') }} *</label>
                <AdminTimeField input-id="t" v-model="editTime" :label="t('apTime')" step="900" />
              </div>
              <div class="col-span-2">
                <label class="adm-label" for="sv">{{ t('apService') }} *</label>
                <select id="sv" v-model="editServiceId" class="adm-input">
                  <option v-for="s in services" :key="s.id" :value="s.id">{{ serviceName(s) }} · {{ num(s.durationMinutes) }} {{ t('apMin') }}</option>
                </select>
              </div>
              <div class="col-span-2">
                <label class="adm-label" for="notes">{{ t('apNotes') }}</label>
                <textarea id="notes" v-model="editNotes" class="adm-input" rows="3" />
              </div>
              <div class="col-span-2">
                <label class="adm-label" for="reason">{{ t('apReason') }}</label>
                <input id="reason" v-model="editReason" class="adm-input">
              </div>
            </div>
            <button class="adm-btn adm-btn--primary mt-3" :disabled="busy" @click="saveChanges">{{ t('apSave') }}</button>
          </section>

          <section class="adm-card p-4">
            <h3 class="mb-3 font-bold">{{ t('apHistory') }}</h3>
            <p v-if="selected.history.length === 0" class="adm-page-sub">{{ t('apNoHistory') }}</p>
            <ul v-else class="space-y-3 text-sm">
              <li v-for="row in selected.history" :key="row.id" class="border-b adm-line-soft pb-2 last:border-0">
                <p class="font-semibold">{{ row.action }}</p>
                <p class="text-xs adm-muted">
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
