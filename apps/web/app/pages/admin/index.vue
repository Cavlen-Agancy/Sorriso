<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin-auth' })

interface Overview {
  today: string
  stats: { total: number; today: number; pending: number; confirmed: number; cancelled: number; completed: number; noShow: number; upcoming: number }
  byStatus: Array<{ status: string; count: number }>
  recent: Array<{
    id: string
    reference: string
    status: string
    startsAt: string
    patient: { fullName: string; phone: string }
    serviceNameEn: string
    serviceNameAr: string
  }>
}

const api = useApi()
const { locale } = useI18n()
const data = ref<Overview | null>(null)
const loading = ref(true)
const error = ref('')

async function load() {
  loading.value = true
  error.value = ''
  try {
    data.value = await api.get<Overview>('/admin/overview')
  } catch (err) {
    error.value = (err as Error).message
  } finally {
    loading.value = false
  }
}

onMounted(load)

const cards = computed(() => {
  const s = data.value?.stats
  if (!s) return []
  return [
    { label: "Today's appointments", value: s.today, tone: 'bg-yellow/25' },
    { label: 'New pending requests', value: s.pending, tone: 'bg-blue-100' },
    { label: 'Confirmed', value: s.confirmed, tone: 'bg-[#E7F5EC]' },
    { label: 'Next 7 days', value: s.upcoming, tone: 'bg-sand' },
    { label: 'Completed', value: s.completed, tone: 'bg-sand' },
    { label: 'Cancelled', value: s.cancelled, tone: 'bg-[#FDECEA]' },
    { label: 'No-show', value: s.noShow, tone: 'bg-[#FDECEA]' },
    { label: 'All time', value: s.total, tone: 'bg-sand' },
  ]
})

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
</script>

<template>
  <div>
    <header class="mb-6">
      <h1 class="text-2xl font-bold">Overview</h1>
      <p class="text-sm text-ink-muted">
        Live numbers from the clinic database<template v-if="data"> · {{ data.today }}</template>
      </p>
    </header>

    <p v-if="loading" class="text-sm text-ink-muted">Loading…</p>
    <p v-else-if="error" class="rounded border border-[#f0c9c6] bg-[#FDECEA] p-3 text-sm text-[#8a1c14]">
      {{ error }}
      <button class="ms-2 font-bold underline" @click="load">Retry</button>
    </p>

    <template v-else-if="data">
      <div class="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        <div v-for="card in cards" :key="card.label" class="adm-card p-4" :class="card.tone">
          <p class="text-3xl font-bold">{{ card.value }}</p>
          <p class="mt-1 text-xs font-semibold text-ink-muted">{{ card.label }}</p>
        </div>
      </div>

      <section class="adm-card">
        <div class="flex items-center justify-between border-b border-line px-4 py-3">
          <h2 class="font-bold">Recent requests</h2>
          <NuxtLink to="/admin/appointments" class="text-sm font-semibold text-blue-700 hover:underline">All appointments</NuxtLink>
        </div>
        <p v-if="data.recent.length === 0" class="px-4 py-8 text-center text-sm text-ink-muted">
          No appointments yet. New booking requests will appear here.
        </p>
        <table v-else class="adm-table">
          <thead>
            <tr><th>Reference</th><th>Patient</th><th>Service</th><th>When</th><th>Status</th></tr>
          </thead>
          <tbody>
            <tr v-for="item in data.recent" :key="item.id">
              <td class="font-mono text-xs">{{ item.reference }}</td>
              <td>
                <p class="font-semibold">{{ item.patient.fullName }}</p>
                <p class="text-xs text-ink-muted" dir="ltr">{{ item.patient.phone }}</p>
              </td>
              <td>{{ locale === 'ar' ? item.serviceNameAr : item.serviceNameEn }}</td>
              <td class="whitespace-nowrap text-sm">{{ fmt(item.startsAt) }}</td>
              <td><span class="adm-badge" :class="statusTone[item.status]">{{ item.status }}</span></td>
            </tr>
          </tbody>
        </table>
      </section>
    </template>
  </div>
</template>
