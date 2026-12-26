<script setup lang="ts">
definePageMeta({ layout: 'admin2', middleware: 'admin-auth' })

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
const { t, locale: adminLocale, dir, formatDate, formatDay, serviceName, num, errorText } = useAdminI18n()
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

const PATH: Record<string, string> = {
  calendar: 'M4 7h16M8 3v4M16 3v4M5 7h14a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1z',
  bell: 'M18 8a6 6 0 1 0-12 0c0 6-2 7-2 7h16s-2-1-2-7M13.7 20a2 2 0 0 1-3.4 0',
  check: 'M20 6L9 17l-5-5',
  close: 'M18 6L6 18M6 6l12 12',
  bolt: 'M13 2L4 14h6l-1 8 9-12h-6l1-8z',
  users: 'M16 19v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1M9.5 10a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM17 4.2a3.5 3.5 0 0 1 0 6.6M21 19v-1a4 4 0 0 0-3-3.8',
  grid: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
}

const stats = computed(() => {
  const s = data.value?.stats
  if (!s) return []
  return [
    { key: 'today', label: t('statToday'), sub: t('statTodaySub'), value: s.today, icon: 'calendar', to: '/admin/appointments', link: t('linkOpenDay'), perm: 'VIEW_APPOINTMENTS' },
    { key: 'pending', label: t('statPending'), sub: t('statPendingSub'), value: s.pending, icon: 'bell', to: '/admin/appointments?status=PENDING', link: t('linkReview'), perm: 'VIEW_APPOINTMENTS' },
    { key: 'confirmed', label: t('statConfirmed'), sub: t('statConfirmedSub'), value: s.confirmed, icon: 'check', to: '/admin/appointments?status=CONFIRMED', link: t('linkViewConfirmed'), perm: 'VIEW_APPOINTMENTS' },
    { key: 'cancelled', label: t('statCancelled'), sub: t('statCancelledSub'), value: s.cancelled, icon: 'close', to: '/admin/appointments?status=CANCELLED', link: t('linkViewCancelled'), perm: 'VIEW_APPOINTMENTS' },
  ].filter((stat) => can(stat.perm))
})

const peak = computed(() => Math.max(0, ...(data.value?.series ?? []).map((p) => p.count)))

const chart = computed(() => {
  const series = data.value?.series ?? []
  // The badge reports the real peak; the scale only borrows a floor of 1 so an
  // all-zero series still draws a baseline instead of collapsing.
  const top = peak.value <= 4 ? Math.max(1, peak.value) : Math.ceil(peak.value / 4) * 4
  const steps = peak.value <= 4 ? Math.max(1, peak.value) : 4
  const n = Math.max(1, series.length - 1)
  const plot = { w: 720, h: 170, top: 10 }
  const points = series.map((p, i) => {
    const step = plot.w / n
    const x = dir.value === 'rtl' ? plot.w - i * step : i * step
    return { ...p, x, y: plot.top + (1 - p.count / top) * (plot.h - plot.top) }
  })
  return {
    top,
    points,
    line: points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' '),
    area: points.length ? `M0,${plot.h} L${points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' L')} L${plot.w},${plot.h} Z` : '',
    plot,
    ticks: Array.from({ length: steps + 1 }, (_, i) => {
      const value = Math.round(top - (i * top) / steps)
      return {
        value,
        pct: ((plot.top + (1 - value / top) * (plot.h - plot.top)) / plot.h) * 100,
      }
    }),
  }
})

const periodTotal = computed(() => (data.value?.series ?? []).reduce((sum, p) => sum + p.count, 0))

const snapshot = computed(() => {
  const d = data.value
  if (!d) return []
  return [
    { label: t('snapshotServices'), value: d.counts.services, hint: t('snapshotServicesHint'), icon: 'bolt', tone: 'amber', to: '/admin/services', perm: 'MANAGE_SERVICES' },
    { label: t('snapshotPatients'), value: d.counts.patients, hint: t('snapshotPatientsHint'), icon: 'users', tone: 'blue', to: '/admin/patients', perm: 'MANAGE_PATIENTS' },
    { label: t('snapshotUpcoming'), value: d.stats.upcoming, hint: t('snapshotUpcomingHint'), icon: 'calendar', tone: 'blue', to: '/admin/calendar', perm: 'VIEW_APPOINTMENTS' },
    { label: t('snapshotCompleted'), value: d.stats.completed, hint: t('snapshotCompletedHint'), icon: 'check', tone: 'green', to: '/admin/appointments?status=COMPLETED', perm: 'VIEW_APPOINTMENTS' },
  ].filter((row) => can(row.perm))
})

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
  return new Intl.DateTimeFormat(adminLocale.value === 'ar' ? 'ar-EG' : 'en-GB', { day: '2-digit', month: '2-digit' })
    .format(new Date(`${day}T12:00:00`))
}

/** Counts on this page print in Latin digits: Arabic-Indic zero is a dot, which reads as a speck at display size. */
const bigNum = (value: number) => new Intl.NumberFormat('en-US').format(value)

const todayLabel = computed(() => (data.value?.today ? formatDay(data.value.today) : ''))
</script>

<template>
  <main class="ov-body">
    <section class="ov-hero">
      <span class="ov-hero-icon">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" width="21" height="21" aria-hidden="true">
          <path :d="PATH.grid" />
        </svg>
      </span>
      <div>
        <h1>{{ t('navOverview') }}</h1>
        <p>{{ t('overviewSub') }}<template v-if="todayLabel"> • {{ todayLabel }}</template></p>
      </div>
      <div class="ov-hero-actions">
        <span class="ov-pill">{{ t('last14') }}</span>
        <button class="an-ghost-btn" type="button" :disabled="loading" @click="load">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" width="15" height="15" aria-hidden="true">
            <path d="M20 11a8 8 0 1 0-2.3 5.7M20 5v6h-6" />
          </svg>
          {{ t('refresh') }}
        </button>
      </div>
    </section>

    <p v-if="error" class="ov-error" role="alert">{{ error }}</p>

    <div v-if="loading && !data" class="ov-kpis">
      <div v-for="n in 4" :key="n" class="ov-card ov-kpi ov-skel-block" />
    </div>
    <div v-else-if="data" class="ov-kpis">
      <article
        v-for="stat in stats"
        :key="stat.key"
        class="ov-card ov-kpi"
        :class="[`ov-kpi--${stat.key}`, { 'ov-kpi--today': stat.key === 'today' }]"
      >
        <span class="ov-kpi-icon" :class="`tone-${stat.key}`">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" width="19" height="19" aria-hidden="true">
            <path :d="PATH[stat.icon]" />
          </svg>
        </span>
        <p class="ov-kpi-title">{{ stat.label }}</p>
        <p class="ov-kpi-sub">{{ stat.sub }}</p>
        <p class="ov-kpi-value">{{ bigNum(stat.value) }}</p>
        <NuxtLink :to="stat.to" class="ov-kpi-link">
          {{ stat.link }}
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="13" height="13" aria-hidden="true">
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </NuxtLink>
        <span class="ov-kpi-art" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round">
            <path :d="PATH[stat.icon]" />
          </svg>
        </span>
      </article>
    </div>

    <div class="ov-row2">
      <section class="ov-card ov-snap">
        <div class="ov-snap-head">
          <h2>{{ t('snapshot') }}</h2>
          <NuxtLink v-if="can('MANAGE_PATIENTS')" to="/admin/patients" class="ov-pill">{{ t('navPatients') }}</NuxtLink>
        </div>
        <template v-if="loading && !data">
          <div v-for="n in 4" :key="n" class="ov-skel-row" />
        </template>
        <template v-else>
          <NuxtLink v-for="row in snapshot" :key="row.label" :to="row.to" class="ov-snap-row">
            <span class="ov-snap-icon" :class="`tone-${row.tone}`">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" width="17" height="17" aria-hidden="true">
                <path :d="PATH[row.icon]" />
              </svg>
            </span>
            <span>
              <span class="ov-snap-label">{{ row.label }}</span>
              <span class="ov-snap-hint">{{ row.hint }}</span>
            </span>
            <span class="ov-snap-value">{{ bigNum(row.value) }}</span>
          </NuxtLink>
        </template>
      </section>

      <section class="ov-card ov-chart">
        <div class="ov-chart-head">
          <div>
            <h2>{{ t('appointmentsPerDay') }}</h2>
            <p class="ov-chart-sub">{{ bigNum(periodTotal) }} {{ t('bookedLast14') }}</p>
          </div>
          <span class="ov-pill">{{ t('peak') }}: {{ bigNum(peak) }}</span>
        </div>
        <div class="ov-chart-body">
          <div class="ov-plot">
            <div class="ov-plot-y" aria-hidden="true">
              <span v-for="tick in chart.ticks" :key="`y-${tick.value}`" :style="{ top: `${tick.pct}%` }">{{ bigNum(tick.value) }}</span>
            </div>
            <div class="ov-plot-area">
              <span
                v-for="tick in chart.ticks"
                :key="`g-${tick.value}`"
                class="ov-grid-line"
                :style="{ top: `${tick.pct}%` }"
                aria-hidden="true"
              />
              <svg viewBox="0 0 720 170" preserveAspectRatio="none" role="img" :aria-label="t('appointmentsPerDay')">
                <defs>
                  <linearGradient id="ovArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="#246C95" stop-opacity=".22" />
                    <stop offset="100%" stop-color="#246C95" stop-opacity="0" />
                  </linearGradient>
                </defs>
                <path v-if="chart.area" :d="chart.area" fill="url(#ovArea)" />
                <polyline
                  v-if="chart.points.length"
                  :points="chart.line"
                  fill="none"
                  stroke="#246C95"
                  stroke-width="2"
                  stroke-linejoin="round"
                  stroke-linecap="round"
                  vector-effect="non-scaling-stroke"
                />
                <circle v-for="p in chart.points" :key="p.day" :cx="p.x" :cy="p.y" r="3" fill="#fff" stroke="#246C95" stroke-width="1.6" vector-effect="non-scaling-stroke" />
              </svg>
            </div>
          </div>
          <div class="ov-axis" :dir="dir">
            <span v-for="p in chart.points" :key="p.day">{{ dayLabel(p.day) }}</span>
          </div>
        </div>
      </section>
    </div>

    <section class="ov-card ov-recent">
      <div class="ov-recent-head">
        <h2>{{ t('recent') }}</h2>
        <NuxtLink to="/admin/appointments" class="an-ghost-btn">
          {{ t('allAppointments') }}
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="13" height="13" aria-hidden="true">
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </NuxtLink>
      </div>
      <div v-if="data && data.recent.length === 0" class="ov-empty">
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <rect x="10" y="14" width="44" height="38" rx="6" />
          <path d="M10 26h44M22 8v10M42 8v10M26 38h12" />
        </svg>
        <div>
          <p class="ov-empty-title">{{ t('recentEmpty') }}</p>
        </div>
      </div>
      <ul v-else-if="data" class="ov-recent-list">
        <li v-for="item in data.recent" :key="item.id">
          <span class="ov-recent-name">{{ item.patient.fullName }}</span>
          <span class="ov-recent-service">{{ serviceName(item) }}</span>
          <span class="ov-recent-when">{{ fmt(item.startsAt) }}</span>
          <span class="ov-recent-status" :data-status="item.status">{{ statusLabel(item.status) }}</span>
        </li>
      </ul>
    </section>
  </main>
</template>
