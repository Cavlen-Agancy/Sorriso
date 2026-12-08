<script setup lang="ts">
import { ChevronLeft, ChevronRight, Loader2 } from 'lucide-vue-next'

const props = defineProps<{
  modelValue: string
  minDay?: string
  maxDay?: string
  compact?: boolean
}>()

const emit = defineEmits<{ 'update:modelValue': [string] }>()

const { t, locale } = useI18n()

interface MonthDay { day: string, open: boolean, reason: string }
interface MonthResponse { month: string, timezone: string, today: string, horizonDays: number, days: MonthDay[] }

const months = ref<Record<string, MonthResponse>>({})
const loading = ref(false)
const viewMonth = ref('')
const today = ref('')

const monthLabel = computed(() => {
  if (!viewMonth.value) return ''
  const [y, m] = viewMonth.value.split('-').map(Number)
  return new Intl.DateTimeFormat(locale.value === 'en' ? 'en-GB' : 'ar-EG', { month: 'long', year: 'numeric' })
    .format(new Date(Date.UTC(y!, m! - 1, 1, 12)))
})

const weekdayLabels = computed(() => {
  const fmt = new Intl.DateTimeFormat(locale.value === 'en' ? 'en-GB' : 'ar-EG', { weekday: 'short' })
  // Week starts on Sunday in Egypt.
  return Array.from({ length: 7 }, (_, i) => fmt.format(new Date(Date.UTC(2024, 0, 7 + i, 12))))
})

const dayMap = computed(() => {
  const res = months.value[viewMonth.value]
  const map = new Map<string, MonthDay>()
  res?.days.forEach(d => map.set(d.day, d))
  return map
})

const cells = computed(() => {
  if (!viewMonth.value) return []
  const [y, m] = viewMonth.value.split('-').map(Number)
  const first = new Date(Date.UTC(y!, m! - 1, 1, 12))
  const offset = first.getUTCDay() // 0 = Sunday
  const daysInMonth = new Date(Date.UTC(y!, m!, 0)).getUTCDate()
  const out: { day: string | null, num: number | null, open: boolean, isToday: boolean }[] = []
  for (let i = 0; i < offset; i++) out.push({ day: null, num: null, open: false, isToday: false })
  for (let d = 1; d <= daysInMonth; d++) {
    const day = `${viewMonth.value}-${String(d).padStart(2, '0')}`
    const meta = dayMap.value.get(day)
    const inRange = (!props.minDay || day >= props.minDay) && (!props.maxDay || day <= props.maxDay)
    out.push({ day, num: d, open: Boolean(meta?.open) && inRange, isToday: day === today.value })
  }
  return out
})

const currentMonth = computed(() => (today.value || '').slice(0, 7))

const canPrev = computed(() => Boolean(viewMonth.value) && Boolean(currentMonth.value) && viewMonth.value > currentMonth.value)
const canNext = computed(() => {
  if (!viewMonth.value) return false
  const [y, m] = viewMonth.value.split('-').map(Number)
  const nextFirst = new Date(Date.UTC(y!, m!, 1, 12))
  const nextMonth = `${nextFirst.getUTCFullYear()}-${String(nextFirst.getUTCMonth() + 1).padStart(2, '0')}`
  if (!props.maxDay) return true
  return props.maxDay.slice(0, 7) >= nextMonth
})

async function loadMonth(month: string) {
  if (!month || months.value[month]) return
  loading.value = true
  try {
    const res = await $fetch<MonthResponse>('/api/availability/month', { query: { month } })
    months.value = { ...months.value, [month]: res }
    if (res.today) today.value = res.today
  } catch {
    months.value = { ...months.value, [month]: { month, timezone: '', today: today.value, horizonDays: 0, days: [] } }
  } finally {
    loading.value = false
  }
}

function shiftMonth(delta: number) {
  if (!viewMonth.value) return
  const [y, m] = viewMonth.value.split('-').map(Number)
  const d = new Date(Date.UTC(y!, m! - 1 + delta, 1, 12))
  const next = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`
  if (delta < 0 && !canPrev.value) return
  if (delta > 0 && !canNext.value) return
  viewMonth.value = next
  loadMonth(next)
}

function pick(day: string | null, open: boolean) {
  if (!day || !open) return
  emit('update:modelValue', day)
}

onMounted(async () => {
  const start = props.modelValue || props.minDay || ''
  viewMonth.value = start.slice(0, 7)
  await loadMonth(viewMonth.value)
})

watch(() => props.modelValue, (val) => {
  if (!val) return
  const month = val.slice(0, 7)
  if (month !== viewMonth.value) {
    viewMonth.value = month
    loadMonth(month)
  }
})
</script>

<template>
  <div class="rounded-2xl border border-line bg-paper p-3">
    <div class="flex items-center justify-between gap-2">
      <button
        type="button"
        class="inline-flex h-9 w-9 items-center justify-center rounded-full border border-line text-ink transition-colors hover:border-ink/30 disabled:cursor-not-allowed disabled:opacity-35"
        :disabled="!canPrev"
        :aria-label="t('home.booking.prevMonth')"
        @click="shiftMonth(-1)"
      >
        <ChevronRight class="h-4 w-4" aria-hidden="true" />
      </button>
      <span class="flex items-center gap-2 text-[14px] font-black text-ink">
        <Loader2 v-if="loading" class="h-3.5 w-3.5 animate-spin text-brand-blue" aria-hidden="true" />
        {{ monthLabel }}
      </span>
      <button
        type="button"
        class="inline-flex h-9 w-9 items-center justify-center rounded-full border border-line text-ink transition-colors hover:border-ink/30 disabled:cursor-not-allowed disabled:opacity-35"
        :disabled="!canNext"
        :aria-label="t('home.booking.nextMonth')"
        @click="shiftMonth(1)"
      >
        <ChevronLeft class="h-4 w-4" aria-hidden="true" />
      </button>
    </div>

    <div class="mt-2 grid grid-cols-7 gap-1 text-center">
      <span
        v-for="(w, i) in weekdayLabels"
        :key="i"
        class="py-1 text-[11px] font-bold text-ink/40"
      >{{ w }}</span>
    </div>

    <div class="grid grid-cols-7 gap-1" :class="compact ? 'text-[13px]' : 'text-[14px]'">
      <template v-for="(cell, i) in cells" :key="i">
        <span v-if="!cell.day" class="h-9" />
        <button
          v-else
          type="button"
          class="relative flex h-9 items-center justify-center rounded-xl font-bold tabular-nums transition-all duration-150"
          :class="[
            cell.day === modelValue
              ? 'bg-ink text-paper shadow-[0_10px_20px_-16px_rgba(15,35,48,0.9)]'
              : cell.open
                ? 'bg-sand/50 text-ink hover:-translate-y-0.5 hover:bg-sand'
                : 'cursor-not-allowed text-ink/25',
            cell.isToday && cell.day !== modelValue ? 'ring-1 ring-brand-blue/40' : '',
          ]"
          :disabled="!cell.open"
          :aria-pressed="cell.day === modelValue"
          @click="pick(cell.day, cell.open)"
        >
          {{ cell.num }}
        </button>
      </template>
    </div>
  </div>
</template>
