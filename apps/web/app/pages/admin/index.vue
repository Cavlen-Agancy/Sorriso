<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin-auth' })

interface Overview {
  today: string
  stats: { total: number; today: number; pending: number; confirmed: number; cancelled: number; completed: number; noShow: number; upcoming: number }
  byStatus: Array<{ status: string; count: number }>
  series: Array<{ day: string; count: number }>
  counts: { services: number; patients: number }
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
const { t, locale: adminLocale, formatDate, formatDay, serviceName, num, errorText } = useAdminI18n()
const { can } = useAdminAuth()
const data = ref<Overview | null>(null)
const loading = ref(true)
const error = ref('')

async function load() {
  loading.value = true
  error.value = ''
  try {
    data.value = await api.get<Overview>('/admin/overview')
  } catch (err) {
    error.value = errorText(err)
  } finally {
    loading.value = false
  }
}

onMounted(load)

const stats = computed(() => {
  const s = data.value?.stats
  if (!s) return []
  return [
    { key: 'today', label: t('statToday'), sub: t('statTodaySub'), value: s.today, icon: 'calendar', featured: true, to: '/admin/appointments', link: t('linkOpenDay'), perm: 'VIEW_APPOINTMENTS' },
    { key: 'pending', label: t('statPending'), sub: t('statPendingSub'), value: s.pending, icon: 'bell', to: '/admin/appointments?status=PENDING', link: t('linkReview'), perm: 'VIEW_APPOINTMENTS' },
    { key: 'confirmed', label: t('statConfirmed'), sub: t('statConfirmedSub'), value: s.confirmed, icon: 'check', to: '/admin/appointments?status=CONFIRMED', link: t('linkViewConfirmed'), perm: 'VIEW_APPOINTMENTS' },
    { key: 'cancelled', label: t('statCancelled'), sub: t('statCancelledSub'), value: s.cancelled, icon: 'close', to: '/admin/appointments?status=CANCELLED', link: t('linkViewCancelled'), perm: 'VIEW_APPOINTMENTS' },
  ].filter((stat) => can(stat.perm))
})

const ICONS: Record<string, string> = {
  calendar: 'M4 7h16M8 3v4M16 3v4M5 7h14a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1z',
  bell: 'M18 8a6 6 0 1 0-12 0c0 6-2 7-2 7h16s-2-1-2-7M13.7 20a2 2 0 0 1-3.4 0',
  check: 'M20 6L9 17l-5-5',
  close: 'M18 6L6 18M6 6l12 12',
}

const chart = computed(() => {
  const series = data.value?.series ?? []
  const max = Math.max(1, ...series.map((p) => p.count))
  return { max, points: series.map((p) => ({ ...p, height: Math.round((p.count / max) * 100) })) }
})

const periodTotal = computed(() => (data.value?.series ?? []).reduce((sum, p) => sum + p.count, 0))

const snapshot = computed(() => {
  const d = data.value
  if (!d) return []
  return [
    { label: t('snapshotServices'), value: d.counts.services, hint: t('snapshotServicesHint'), to: '/admin/services', perm: 'MANAGE_SERVICES' },
    { label: t('snapshotPatients'), value: d.counts.patients, hint: t('snapshotPatientsHint'), to: '/admin/patients', perm: 'MANAGE_PATIENTS' },
    { label: t('snapshotUpcoming'), value: d.stats.upcoming, hint: t('snapshotUpcomingHint'), to: '/admin/calendar', perm: 'VIEW_APPOINTMENTS' },
    { label: t('snapshotCompleted'), value: d.stats.completed, hint: t('snapshotCompletedHint'), to: '/admin/appointments?status=COMPLETED', perm: 'VIEW_APPOINTMENTS' },
  ].filter((row) => can(row.perm))
})

const statusKey: Record<string, string> = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
  REJECTED: 'rejected',
  NO_SHOW: 'no_show',
}

const STATUS_KEY: Record<string, string> = {
  PENDING: 'statusPending',
  CONFIRMED: 'statusConfirmed',
  COMPLETED: 'statusCompleted',
  CANCELLED: 'statusCancelled',
  REJECTED: 'statusRejected',
  NO_SHOW: 'statusNoShow',
}

function statusLabel(status: string) {
  return t((STATUS_KEY[status] ?? 'statusPending') as never)
}

function fmt(iso: string) {
  return formatDate(iso)
}

function dayLabel(day: string) {
  return new Intl.DateTimeFormat(adminLocale.value === 'ar' ? 'ar-EG' : 'en-GB', { day: '2-digit', month: 'short' })
    .format(new Date(`${day}T12:00:00`))
}
</script>

<template>
  <div>
    <header class="adm-page-head">
      <div>
        <h1 class="adm-page-title">{{ t('overviewTitle') }}</h1>
        <p class="adm-page-sub">
          {{ t('overviewSub') }}<template v-if="data"> · {{ formatDay(data.today) }}</template>
        </p>
      </div>
      <div class="adm-page-actions">
        <span class="adm-btn adm-btn--pill" aria-hidden="true">{{ t('last14') }}</span>
        <button class="adm-btn" type="button" :disabled="loading" @click="load">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M20 11a8 8 0 1 0-2.3 5.7M20 5v6h-6" />
          </svg>
          {{ t('refresh') }}
        </button>
      </div>
    </header>

    <p v-if="error" class="adm-alert adm-alert--error mb-5">
      {{ error }}
      <button class="font-semibold underline ms-2" type="button" @click="load">{{ t('retry') }}</button>
    </p>

    <div v-if="loading && !data" class="adm-dash-skeleton">
      <AdminSkeleton variant="stats" />
      <div class="adm-skel-split">
        <AdminSkeleton variant="cards" :rows="3" />
        <AdminSkeleton variant="cards" :rows="4" />
      </div>
    </div>

    <template v-if="data">
      <section class="adm-stats">
        <article
          v-for="stat in stats"
          :key="stat.key"
          class="adm-stat"
          :class="{ 'adm-stat--featured': stat.featured }"
        >
          <div class="adm-stat-top">
            <span class="adm-stat-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path :d="ICONS[stat.icon]" />
              </svg>
            </span>
            <div>
              <p class="adm-stat-label">{{ stat.label }}</p>
              <p class="adm-stat-sub">{{ stat.sub }}</p>
            </div>
          </div>
          <p class="adm-stat-value">{{ num(stat.value) }}</p>
          <div class="adm-stat-foot">
            <NuxtLink :to="stat.to" class="font-medium">{{ stat.link }}</NuxtLink>
            <span aria-hidden="true">→</span>
          </div>
        </article>
      </section>

      <section class="adm-grid mt-5 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)]">
        <article class="adm-card">
          <div class="adm-card-head">
            <h2 class="adm-card-title">{{ t('snapshot') }}</h2>
            <NuxtLink v-if="can('MANAGE_PATIENTS')" to="/admin/patients" class="adm-btn adm-btn--sm adm-btn--pill">{{ t('patients') }}</NuxtLink>
          </div>
          <div class="adm-card-body pt-1">
            <NuxtLink
              v-for="row in snapshot"
              :key="row.label"
              :to="row.to"
              class="adm-list-row"
            >
              <div>
                <p class="font-medium">{{ row.label }}</p>
                <p class="text-[13px] adm-muted">{{ row.hint }}</p>
              </div>
              <span class="adm-chip-icon">{{ num(row.value) }}</span>
            </NuxtLink>
          </div>
        </article>

        <article class="adm-card">
          <div class="adm-card-head">
            <div>
              <h2 class="adm-card-title">{{ t('chartTitle') }}</h2>
              <p class="text-[13px] adm-muted mt-1">{{ num(periodTotal) }} {{ t('chartSub') }}</p>
            </div>
            <span class="adm-delta adm-delta--flat">{{ t('chartPeak') }} {{ num(chart.max) }}</span>
          </div>
          <div class="adm-card-body">
            <div class="adm-chart">
              <div
                v-for="point in chart.points"
                :key="point.day"
                class="adm-chart-col"
                :class="{ 'is-peak': point.count === chart.max && point.count > 0 }"
                :title="`${dayLabel(point.day)}: ${point.count}`"
              >
                <span v-if="point.count > 0" class="adm-chart-value">{{ num(point.count) }}</span>
                <div class="adm-chart-bar" :style="{ height: `${Math.max(3, point.height)}%` }" />
                <span class="adm-chart-label">{{ dayLabel(point.day) }}</span>
              </div>
            </div>
          </div>
        </article>
      </section>

      <section class="adm-card mt-5">
        <div class="adm-card-head">
          <h2 class="adm-card-title">{{ t('recent') }}</h2>
          <NuxtLink v-if="can('VIEW_APPOINTMENTS')" to="/admin/appointments" class="adm-btn adm-btn--sm">{{ t('allAppointments') }}</NuxtLink>
        </div>
        <p v-if="data.recent.length === 0" class="adm-empty">
          {{ t('recentEmpty') }}
        </p>
        <div v-else class="overflow-x-auto">
          <table class="adm-table">
            <thead>
              <tr>
                <th>{{ t('colPatient') }}</th>
                <th>{{ t('colService') }}</th>
                <th>{{ t('colWhen') }}</th>
                <th>{{ t('colReference') }}</th>
                <th>{{ t('colStatus') }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="item in data.recent" :key="item.id">
                <td :data-label="t('colPatient')">
                  <div class="flex items-center gap-3">
                    <span class="adm-chip-icon">{{ item.patient.fullName.slice(0, 2).toUpperCase() }}</span>
                    <div>
                      <p class="font-medium leading-tight">{{ item.patient.fullName }}</p>
                      <p class="text-[12.5px] adm-muted" dir="ltr">{{ item.patient.phone }}</p>
                    </div>
                  </div>
                </td>
                <td :data-label="t('colService')">{{ serviceName({ nameAr: item.serviceNameAr, nameEn: item.serviceNameEn }) }}</td>
                <td class="adm-num whitespace-nowrap" :data-label="t('colWhen')">{{ fmt(item.startsAt) }}</td>
                <td class="adm-muted text-[13px]" :data-label="t('colReference')">{{ item.reference }}</td>
                <td :data-label="t('colStatus')">
                  <span class="adm-badge" :class="`adm-badge--${statusKey[item.status] ?? ''}`">
                    <span class="adm-dot" />{{ statusLabel(item.status) }}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </template>
  </div>
</template>
