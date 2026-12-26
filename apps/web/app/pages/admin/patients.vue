<script setup lang="ts">
definePageMeta({ layout: 'admin2', middleware: 'admin-auth', perm: 'MANAGE_PATIENTS' })

interface PatientRow {
  id: string
  fullName: string
  phone: string
  email: string | null
  notes: string | null
  appointmentCount?: number
  createdAt: string
}

interface HistoryRow {
  id: string
  reference: string
  startsAt: string
  status: string
  serviceNameAr: string
  serviceNameEn: string
  serviceDurationMinutes: number
}

const api = useApi()
const { t, locale: adminLocale, formatDate, serviceName, num, errorText } = useAdminI18n()

// Each dashboard page names itself in the browser tab.
useHead({ title: () => `${t('ptTitle')} · ${t('brand')}` })
const { can } = useAdminAuth()
const { locale } = useI18n()

const items = ref<PatientRow[]>([])
const total = ref(0)
const page = ref(1)
const pageSize = 20
const q = ref('')
const loading = ref(false)
const error = ref('')

const selected = ref<{ patient: PatientRow; appointments: HistoryRow[] } | null>(null)
const notes = ref('')
const saving = ref(false)

async function load() {
  loading.value = true
  error.value = ''
  try {
    const result = await api.get<{ items: PatientRow[]; total: number }>('/admin/patients', {
      page: page.value,
      pageSize,
      q: q.value || undefined,
    })
    items.value = result.items
    total.value = result.total
  } catch (err) {
    error.value = errorText(err)
  } finally {
    loading.value = false
  }
}

async function open(id: string) {
  const result = await api.get<{ patient: PatientRow; appointments: HistoryRow[] }>(`/admin/patients/${id}`)
  selected.value = result
  notes.value = result.patient.notes ?? ''
}

async function saveNotes() {
  if (!selected.value) return
  saving.value = true
  try {
    await api.patch(`/admin/patients/${selected.value.patient.id}`, { notes: notes.value })
    await open(selected.value.patient.id)
    await load()
  } catch (err) {
    error.value = errorText(err)
  } finally {
    saving.value = false
  }
}

function fmt(iso: string) {
  return new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Africa/Cairo' }).format(new Date(iso))
}

onMounted(load)
</script>

<template>
  <div>
    <header class="adm-page-head">
      <h1 class="adm-page-title">{{ t('ptTitle') }}</h1>
      <p class="adm-page-sub">{{ num(total) }} {{ t('ptSubWord') }}</p>
    </header>

    <form class="adm-card mb-4 flex gap-2 p-4" @submit.prevent="page = 1; load()">
      <input v-model="q" class="adm-input" :placeholder="t('ptSearchHint')">
      <button class="adm-btn adm-btn--primary" type="submit">{{ t('ptSearch') }}</button>
    </form>

    <p v-if="error" class="adm-alert adm-alert--error mb-3">{{ error }}</p>

    <div class="adm-card overflow-x-auto">
      <AdminSkeleton v-if="loading" variant="table" :rows="5" :columns="4" />
      <AdminEmpty
        v-else-if="items.length === 0"
        icon="users"
        :title="t('ptEmptyTitle')"
        :body="t('ptEmptyBody')"
      />
      <table v-else class="adm-table">
        <thead><tr><th>{{ t('ptName') }}</th><th>{{ t('ptPhone') }}</th><th>{{ t('ptEmail') }}</th><th>{{ t('ptVisits') }}</th><th /></tr></thead>
        <tbody>
          <tr v-for="patient in items" :key="patient.id">
            <td class="font-semibold" :data-label="t('ptName')">{{ patient.fullName }}</td>
            <td dir="ltr" :data-label="t('ptPhone')">{{ patient.phone }}</td>
            <td dir="ltr" :data-label="t('ptEmail')">{{ patient.email || '—' }}</td>
            <td :data-label="t('ptVisits')">{{ num(patient.appointmentCount ?? 0) }}</td>
            <td class="text-end" data-label=""><button class="adm-btn !px-2.5 !py-1 text-xs" @click="open(patient.id)">{{ t('apOpen') }}</button></td>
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

    <div v-if="selected" class="adm-modal-backdrop flex justify-end" @click.self="selected = null">
      <div class="adm-modal h-full w-full max-w-[520px] overflow-y-auto rounded-none rounded-s-2xl p-6">
        <div class="mb-4 flex items-start justify-between">
          <div>
            <h2 class="text-xl font-bold">{{ selected.patient.fullName }}</h2>
            <p class="adm-page-sub" dir="ltr">{{ selected.patient.phone }}</p>
            <p v-if="selected.patient.email" class="adm-page-sub" dir="ltr">{{ selected.patient.email }}</p>
          </div>
          <button class="adm-btn !px-2 !py-1" @click="selected = null">{{ t('apClose') }}</button>
        </div>

        <section class="adm-card mb-4 p-4">
          <h3 class="mb-2 font-bold">{{ t('apNotes') }}</h3>
          <textarea v-model="notes" class="adm-input" rows="3" :disabled="!can('MANAGE_PATIENTS')" />
          <button v-if="can('MANAGE_PATIENTS')" class="adm-btn adm-btn--primary mt-2" :disabled="saving" @click="saveNotes">{{ t('ptSaveNotes') }}</button>
        </section>

        <section class="adm-card p-4">
          <h3 class="mb-3 font-bold">{{ t('ptHistory') }}</h3>
          <p v-if="selected.appointments.length === 0" class="adm-page-sub">{{ t('ptNoAppointments') }}</p>
          <ul v-else class="space-y-2 text-sm">
            <li v-for="row in selected.appointments" :key="row.id" class="border-b adm-line-soft pb-2 last:border-0">
              <p class="font-semibold">{{ row.serviceNameEn }}</p>
              <p class="text-xs adm-muted">{{ fmt(row.startsAt) }} · {{ row.status }} · {{ row.reference }}</p>
            </li>
          </ul>
        </section>
      </div>
    </div>
  </div>
</template>
