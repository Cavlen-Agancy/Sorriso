<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin-auth' })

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
    error.value = (err as Error).message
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
    error.value = (err as Error).message
  } finally {
    saving.value = false
  }
}

function fmt(iso: string) {
  return new Intl.DateTimeFormat(locale.value === 'ar' ? 'ar-EG' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Africa/Cairo' }).format(new Date(iso))
}

onMounted(load)
</script>

<template>
  <div>
    <header class="mb-5">
      <h1 class="text-2xl font-bold">Patients</h1>
      <p class="text-sm text-ink-muted">{{ total }} records · contact details and visit history only</p>
    </header>

    <form class="adm-card mb-4 flex gap-2 p-4" @submit.prevent="page = 1; load()">
      <input v-model="q" class="adm-input" placeholder="Search by name or phone">
      <button class="adm-btn adm-btn--primary" type="submit">Search</button>
    </form>

    <p v-if="error" class="mb-3 rounded border border-[#f0c9c6] bg-[#FDECEA] p-3 text-sm text-[#8a1c14]">{{ error }}</p>

    <div class="adm-card overflow-x-auto">
      <p v-if="loading" class="p-6 text-sm text-ink-muted">Loading…</p>
      <p v-else-if="items.length === 0" class="p-8 text-center text-sm text-ink-muted">No patients yet.</p>
      <table v-else class="adm-table">
        <thead><tr><th>Name</th><th>Phone</th><th>Email</th><th>Visits</th><th /></tr></thead>
        <tbody>
          <tr v-for="patient in items" :key="patient.id">
            <td class="font-semibold">{{ patient.fullName }}</td>
            <td dir="ltr">{{ patient.phone }}</td>
            <td dir="ltr">{{ patient.email || '—' }}</td>
            <td>{{ patient.appointmentCount ?? 0 }}</td>
            <td class="text-end"><button class="adm-btn !px-2.5 !py-1 text-xs" @click="open(patient.id)">Open</button></td>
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

    <div v-if="selected" class="fixed inset-0 z-50 flex justify-end bg-ink/40" @click.self="selected = null">
      <div class="h-full w-full max-w-[520px] overflow-y-auto bg-paper p-5">
        <div class="mb-4 flex items-start justify-between">
          <div>
            <h2 class="text-xl font-bold">{{ selected.patient.fullName }}</h2>
            <p class="text-sm text-ink-muted" dir="ltr">{{ selected.patient.phone }}</p>
            <p v-if="selected.patient.email" class="text-sm text-ink-muted" dir="ltr">{{ selected.patient.email }}</p>
          </div>
          <button class="adm-btn !px-2 !py-1" @click="selected = null">Close</button>
        </div>

        <section class="adm-card mb-4 p-4">
          <h3 class="mb-2 font-bold">Internal notes</h3>
          <textarea v-model="notes" class="adm-input" rows="3" :disabled="!can('MANAGE_PATIENTS')" />
          <button v-if="can('MANAGE_PATIENTS')" class="adm-btn adm-btn--primary mt-2" :disabled="saving" @click="saveNotes">Save notes</button>
        </section>

        <section class="adm-card p-4">
          <h3 class="mb-3 font-bold">Appointment history</h3>
          <p v-if="selected.appointments.length === 0" class="text-sm text-ink-muted">No appointments yet.</p>
          <ul v-else class="space-y-2 text-sm">
            <li v-for="row in selected.appointments" :key="row.id" class="border-b border-line pb-2 last:border-0">
              <p class="font-semibold">{{ locale === 'ar' ? row.serviceNameAr : row.serviceNameEn }}</p>
              <p class="text-xs text-ink-muted">{{ fmt(row.startsAt) }} · {{ row.status }} · {{ row.reference }}</p>
            </li>
          </ul>
        </section>
      </div>
    </div>
  </div>
</template>
