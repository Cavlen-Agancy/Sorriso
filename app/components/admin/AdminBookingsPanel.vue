<script setup lang="ts">
import {
  CalendarDays,
  Filter,
  Loader2,
  RotateCcw,
  Search,
  UserCheck,
  UserMinus,
  UserX,
  X,
} from 'lucide-vue-next'
import { BOOKING_STATUSES } from '~~/shared/booking'


const { t, locale } = useI18n()
const route = useRoute()
const router = useRouter()
const toast = useAdminToast()
const { data: sessionData } = useAdminSession()

const currentUser = computed(() => sessionData.value?.user)
const canViewAll = useAdminCan('bookings.view_all')
const canAssign = useAdminCan('bookings.assign')

const fetch = useRequestFetch()

// Filter state
const statusFilter = ref(String(route.query.status || ''))
const dateFilter = ref(String(route.query.date || ''))
const staffFilter = ref(String(route.query.staffId || ''))
const search = ref(String(route.query.search || ''))
const page = ref(Number(route.query.page) || 1)
const limit = 20

// Multi-select for batch staff cancellation
const selectedIds = ref<string[]>([])

// Query bookings
const { data: bookingsData, refresh, pending } = await useAsyncData(
  'admin-bookings-list',
  () => fetch<any>('/api/admin/bookings', {
    params: {
      status: statusFilter.value || undefined,
      date: dateFilter.value || undefined,
      staffId: staffFilter.value || undefined,
      search: search.value.trim() || undefined,
      page: page.value,
      limit,
    },
  }),
  { watch: [page] },
)

// Active staff for filter dropdown (managers only)
const { data: allUsersData } = await useAsyncData('admin-staff-options', () =>
  canViewAll.value ? fetch<{ staff: { id: string, name: string }[] }>('/api/admin/bookings/staff-options') : Promise.resolve({ staff: [] }),
)
const staffOptions = computed(() => allUsersData.value?.staff || [])

const hasFilters = computed(() => Boolean(
  statusFilter.value || dateFilter.value || staffFilter.value || search.value.trim(),
))

async function applyFilters() {
  page.value = 1
  selectedIds.value = []
  await router.replace({
    query: {
      ...route.query,
      status: statusFilter.value || undefined,
      date: dateFilter.value || undefined,
      staffId: staffFilter.value || undefined,
      search: search.value.trim() || undefined,
      page: undefined,
    },
  })
  await refresh()
}

async function gotoPage(p: number) {
  page.value = p
  selectedIds.value = []
  // The useAsyncData watch on `page` triggers the refresh; no explicit
  // refresh() here (avoids a double fetch).
  await router.replace({
    query: { ...route.query, page: p > 1 ? p : undefined },
  })
}

const dateFilterLabel = computed(() => {
  if (!dateFilter.value) return t('adminBookings.allDates')
  const d = new Date(`${dateFilter.value}T12:00:00Z`)
  return new Intl.DateTimeFormat(locale.value === 'ar' ? 'ar-EG' : 'en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(d)
})

async function clearDateFilter() {
  dateFilter.value = ''
  await applyFilters()
}

async function resetFilters() {
  statusFilter.value = ''
  dateFilter.value = ''
  staffFilter.value = ''
  search.value = ''
  page.value = 1
  selectedIds.value = []
  await router.replace({ query: { tab: route.query.tab } })
  await refresh()
}

function formatDate(iso: string): string {
  if (!iso) return ''
  return new Date(iso).toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

// ── Modals State ──

// 1. Staff Picker / Assign Modal
const assignModalOpen = ref(false)
const targetBooking = ref<any>(null)
const staffPickerLoading = ref(false)
const availableStaff = ref<any[]>([])
const selectedStaffId = ref('')
const assigningLoading = ref(false)

async function openAssignModal(b: any) {
  targetBooking.value = b
  selectedStaffId.value = b.assignedStaffId || ''
  assignModalOpen.value = true
  staffPickerLoading.value = true
  availableStaff.value = []
  try {
    const res = await $fetch<any>(`/api/admin/bookings/${b.id}/staff-picker`)
    availableStaff.value = res.staff || []
  }
  catch (e: any) {
    toast.error(t('bk.error'), e?.data?.message || t('bk.staffLoadError'))
  }
  finally {
    staffPickerLoading.value = false
  }
}

async function submitAssign() {
  if (!targetBooking.value || !selectedStaffId.value) return
  assigningLoading.value = true
  try {
    await $fetch(`/api/admin/bookings/${targetBooking.value.id}/assign`, {
      method: 'PUT',
      body: { staffId: selectedStaffId.value },
    })
    toast.success(
      t('bk.assigned'),
      t('adminBookings.assignedSuccess'),
    )
    assignModalOpen.value = false
    await refresh()
  }
  catch (e: any) {
    toast.error(
      t('bk.assignFailed'),
      e?.data?.message || t('bk.assignStaffFailed'),
    )
  }
  finally {
    assigningLoading.value = false
  }
}

// 2. Staff Cancel Modal (Single or Batch)
const cancelModalOpen = ref(false)
const cancelBookingIds = ref<string[]>([])
const cancelReason = ref('')
const cancellingLoading = ref(false)

function openCancelSingle(b: any) {
  cancelBookingIds.value = [b.id]
  cancelReason.value = ''
  cancelModalOpen.value = true
}

function openCancelBatch() {
  if (!selectedIds.value.length) return
  cancelBookingIds.value = [...selectedIds.value]
  cancelReason.value = ''
  cancelModalOpen.value = true
}

async function submitStaffCancel() {
  if (!cancelBookingIds.value.length) return
  cancellingLoading.value = true
  try {
    await $fetch('/api/admin/bookings/staff-cancel', {
      method: 'POST',
      body: {
        bookingIds: cancelBookingIds.value,
        reason: cancelReason.value.trim() || undefined,
      },
    })
    toast.success(
      t('bk.cancelled'),
      t('adminBookings.cancelSuccess'),
    )
    cancelModalOpen.value = false
    selectedIds.value = []
    await refresh()
  }
  catch (e: any) {
    toast.error(
      t('bk.cancelFailed'),
      e?.data?.message || t('bk.cancelBookingsFailed'),
    )
  }
  finally {
    cancellingLoading.value = false
  }
}

// 3. Cancel Booking Modal (admin)
const cancelOpen = ref(false)
const cancelBooking = ref<any>(null)
const adminCancelReason = ref('')
const adminCancelling = ref(false)

function openCancel(b: any) {
  cancelBooking.value = b
  adminCancelReason.value = ''
  cancelOpen.value = true
}

async function submitAdminCancel() {
  if (!cancelBooking.value) return
  adminCancelling.value = true
  try {
    await $fetch(`/api/admin/bookings/${cancelBooking.value.id}/cancel`, {
      method: 'POST',
      body: { reason: adminCancelReason.value.trim() || undefined },
    })
    toast.success(
      t('bk.cancelled'),
      t('adminBookings.cancelSuccess'),
    )
    cancelOpen.value = false
    await refresh()
  }
  catch (e: any) {
    toast.error(
      t('bk.cancelFailed'),
      e?.data?.message || e?.data?.statusMessage || t('bk.cancelBookingFailed'),
    )
  }
  finally {
    adminCancelling.value = false
  }
}

function isSelected(id: string) {
  return selectedIds.value.includes(id)
}

function toggleSelect(id: string) {
  const i = selectedIds.value.indexOf(id)
  if (i >= 0) selectedIds.value.splice(i, 1)
  else selectedIds.value.push(id)
}
</script>

<template>
  <div>
    <!-- Page Header -->
<div class="mb-4 flex flex-wrap items-center justify-end gap-2">
      <button
          v-if="selectedIds.length > 0"
          type="button"
          class="inline-flex h-11 items-center gap-1.5 rounded-md border border-rose-300 bg-rose-50 px-3.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-300"
          @click="openCancelBatch"
        >
          <UserMinus class="h-3.5 w-3.5" aria-hidden="true" />
          <span>{{ t('adminBookings.cancelSelected') }} ({{ selectedIds.length }})</span>
        </button>
    </div>

    <!-- Filter Toolbar -->
    <div
      class="mb-4 rounded-md border bg-white p-3.5 shadow-xs dark:bg-neutral-900"
      :style="{ borderColor: 'var(--color-border)' }"
    >
      <form class="flex flex-wrap items-center gap-2.5" @submit.prevent="applyFilters">
        <!-- Search Input -->
        <div class="relative min-w-48 flex-1 sm:min-w-64">
          <Search class="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" aria-hidden="true" />
          <input
            v-model="search"
            type="search"
            name="search"
            :aria-label="t('adminBookings.search')"
            :placeholder="t('bk.searchPlaceholder')"
            class="h-11 w-full rounded-md border bg-white ps-9 pe-3 text-xs placeholder:text-neutral-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 dark:bg-bg"
            :style="{ borderColor: 'var(--color-border)' }"
          />
        </div>

        <!-- Status Filter -->
        <select
          v-model="statusFilter"
          :aria-label="t('adminBookings.allStatuses')"
          class="h-11 rounded-md border bg-white px-3 text-xs text-neutral-700 focus:border-primary focus:outline-none dark:bg-bg dark:text-neutral-300"
          :style="{ borderColor: 'var(--color-border)' }"
          @change="applyFilters"
        >
          <option value="">{{ t('adminBookings.allStatuses') }}</option>
          <option v-for="s in BOOKING_STATUSES" :key="s" :value="s">{{ t('st.' + s.toLowerCase()) }}</option>
        </select>

        <!-- Date Filter -->
        <label
          class="relative flex h-11 cursor-pointer items-center gap-1.5 rounded-md border bg-white px-3 text-xs text-neutral-700 focus-within:border-primary dark:bg-bg dark:text-neutral-300"
          :style="{ borderColor: 'var(--color-border)' }"
        >
          <CalendarDays class="h-3.5 w-3.5 shrink-0 text-neutral-400" aria-hidden="true" />
          <span class="whitespace-nowrap font-medium">{{ dateFilterLabel }}</span>
          <input
            v-model="dateFilter"
            type="date"
            :aria-label="t('adminBookings.date')"
            class="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            @change="applyFilters"
          >
          <button
            v-if="dateFilter"
            type="button"
            class="relative z-10 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-700 dark:hover:bg-white/10 dark:hover:text-white"
            :aria-label="t('adminBookings.clearDate')"
            @click.prevent="clearDateFilter"
          >
            <X class="h-3 w-3" aria-hidden="true" />
          </button>
        </label>

        <!-- Staff Filter (Manager view only) -->
        <select
          v-if="canViewAll"
          v-model="staffFilter"
          :aria-label="t('adminBookings.allStaff')"
          class="h-11 rounded-md border bg-white px-3 text-xs text-neutral-700 focus:border-primary focus:outline-none dark:bg-bg dark:text-neutral-300"
          :style="{ borderColor: 'var(--color-border)' }"
          @change="applyFilters"
        >
          <option value="">{{ t('adminBookings.allStaff') }}</option>
          <option v-for="st in staffOptions" :key="st.id" :value="st.id">{{ st.name }}</option>
        </select>

        <!-- Apply Button -->
        <button
          type="submit"
          class="inline-flex h-11 items-center gap-1.5 rounded-md border border-neutral-200 bg-neutral-50 px-3.5 text-xs font-semibold text-neutral-700 hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-300"
        >
          <Filter class="h-3.5 w-3.5" aria-hidden="true" />
          <span>{{ t('bk.filter') }}</span>
        </button>

        <!-- Reset Button -->
        <button
          v-if="hasFilters"
          type="button"
          class="inline-flex h-11 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200"
          @click="resetFilters"
        >
          <RotateCcw class="h-3.5 w-3.5" aria-hidden="true" />
          <span>{{ t('bk.reset') }}</span>
        </button>
      </form>
    </div>

    <!-- Bookings Table Card -->
    <div class="overflow-hidden rounded-md border bg-white shadow-xs dark:bg-neutral-900" :style="{ borderColor: 'var(--color-border)' }">
      <div class="overflow-x-auto">
        <table class="w-full min-w-[980px] text-start text-xs [&_td]:align-middle [&_th]:align-middle">
          <thead class="sticky top-0 z-10">
            <tr class="border-b bg-neutral-50/75 text-[10px] font-semibold uppercase tracking-wider text-neutral-500 dark:bg-neutral-800/40 dark:text-neutral-400" :style="{ borderColor: 'var(--color-border)' }">
              <th scope="col" class="w-8 px-3 py-3 text-center">#</th>
              <th scope="col" class="px-4 py-3 text-start">{{ t('bk.booking') }}</th>
              <th scope="col" class="px-4 py-3 text-start">{{ t('bk.customer') }}</th>
              <th scope="col" class="px-4 py-3 text-start">{{ t('bk.service') }}</th>
              <th scope="col" class="px-4 py-3 text-start">{{ t('bk.time') }}</th>
              <th scope="col" class="px-4 py-3 text-center">{{ t('bk.status') }}</th>
              <th scope="col" class="px-4 py-3 text-start">{{ t('bk.staff') }}</th>
              <th scope="col" class="px-4 py-3 text-end">{{ t('bk.actions') }}</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-neutral-100 dark:divide-neutral-800/60">
            <tr
              v-for="b in bookingsData?.bookings || []"
              :key="b.id"
              class="transition-colors hover:bg-neutral-50/60 dark:hover:bg-neutral-800/40"
            >
              <!-- Checkbox (for staff cancellation) -->
              <td class="px-3 py-3 text-center">
                <input
                  v-if="b.status === 'ASSIGNED' && (canViewAll || b.assignedStaffId === currentUser?.userId)"
                  type="checkbox"
                  :checked="isSelected(b.id)"
                  class="h-3.5 w-3.5 rounded accent-primary"
                  @change="toggleSelect(b.id)"
                />
              </td>

              <!-- Booking Number -->
              <td class="px-4 py-3">
                <span class="font-mono text-xs font-bold text-neutral-900 dark:text-neutral-100">{{ b.bookingNumber }}</span>
              </td>

              <!-- Customer Details + wa.me link -->
              <td class="px-4 py-3">
                <p class="font-semibold text-neutral-900 dark:text-neutral-100">{{ b.customerName }}</p>
                <div class="mt-0.5 flex items-center gap-1.5">
                  <span class="font-mono text-[11px] text-neutral-500" dir="ltr">{{ b.customerPhone }}</span>
                  <a
                    v-if="b.waLink"
                    :href="b.waLink"
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Open WhatsApp chat"
                    class="inline-flex text-emerald-600 hover:text-emerald-700 dark:text-emerald-400" aria-label="Open WhatsApp chat">
                    <IconWhatsApp class="h-3 w-3" />
                  </a>
                </div>
                <p v-if="b.customerEmail" class="text-[10px] text-neutral-400" dir="ltr">{{ b.customerEmail }}</p>
              </td>

              <!-- Service -->
              <td class="px-4 py-3">
                <p class="font-medium text-neutral-800 dark:text-neutral-200">{{ b.service?.name }}</p>
                <span class="text-[10px] text-neutral-400">{{ b.durationMinSnapshot }} min</span>
              </td>

              <!-- Appointment Time -->
              <td class="px-4 py-3 whitespace-nowrap tabular-nums text-neutral-700 dark:text-neutral-300" dir="ltr">
                {{ formatDate(b.startsAt) }}
              </td>

              <!-- Booking Status -->
              <td class="px-4 py-3 text-center whitespace-nowrap">
                <AdminStatusBadge :status="b.status" size="sm" />
              </td>

              <!-- Assigned Staff -->
              <td class="px-4 py-3">
                <span v-if="b.assignedStaff" class="inline-flex items-center gap-1 font-medium text-neutral-800 dark:text-neutral-200">
                  <UserCheck class="h-3 w-3 text-emerald-600" aria-hidden="true" />
                  {{ b.assignedStaff.name }}
                </span>
                <span v-else class="text-[11px] text-neutral-400 italic">{{ t('bk.unassigned') }}</span>
              </td>

              <!-- Actions -->
              <td class="px-4 py-3 text-end whitespace-nowrap">
                <div class="flex items-center justify-end gap-1.5">
                  <!-- Assign / Reassign (Manager only) -->
                  <button
                    v-if="canAssign"
                    type="button"
                    class="inline-flex items-center gap-1 rounded border border-neutral-300 px-2 py-1 text-[11px] font-semibold text-neutral-700 hover:bg-neutral-50 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800 transition-colors"
                    @click="openAssignModal(b)"
                  >
                    <UserCheck class="h-3 w-3" aria-hidden="true" />
                    <span>{{ b.assignedStaffId ? 'Reassign' : 'Assign' }}</span>
                  </button>

                  <!-- Cancel booking -->
                  <button
                    v-if="canViewAll && (b.status === 'UNASSIGNED' || b.status === 'ASSIGNED')"
                    type="button"
                    class="inline-flex items-center gap-1 rounded border border-rose-300 bg-rose-50 px-2 py-1 text-[11px] font-bold text-rose-700 hover:bg-rose-100 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-300 transition-colors"
                    title="Cancel booking"
                    @click="openCancel(b)" aria-label="Cancel booking">
                    <X class="h-3 w-3" aria-hidden="true" />
                    <span>{{ t('bk.cancelBooking') }}</span>
                  </button>

                  <!-- Staff Cancel (Assigned staff or manager) -->
                  <button
                    v-if="b.status === 'ASSIGNED' && (canViewAll || b.assignedStaffId === currentUser?.userId)"
                    type="button"
                    class="inline-flex items-center gap-1 rounded border border-rose-200 px-2 py-1 text-[11px] font-medium text-rose-600 hover:bg-rose-50 dark:border-rose-900/50 dark:text-rose-400 dark:hover:bg-rose-950/40 transition-colors"
                    title="Cancel assignment and return to queue"
                    @click="openCancelSingle(b)" aria-label="Cancel assignment and return to queue">
                    <UserX class="h-3 w-3" aria-hidden="true" />
                    <span>{{ t('bk.cancel') }}</span>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Empty State -->
      <div v-if="!bookingsData?.bookings?.length && !pending" class="p-4">
        <AdminEmptyState
          :title="t('adminBookings.noBookings')"
          :description="t('adminBookings.noBookingsHint')"
          :icon="CalendarDays"
        />
      </div>

      <!-- Pagination -->
      <AdminPagination
        v-if="(bookingsData?.pages || 1) > 1"
        :page="page"
        :pages="bookingsData?.pages || 1"
        :total="bookingsData?.total || 0"
        item-name="bookings"
        @change="gotoPage"
      />
    </div>

    <!-- ── 1. ASSIGN / REASSIGN MODAL ── -->
    <div
      v-if="assignModalOpen"
      class="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-xs"
      role="dialog"
      @click.self="assignModalOpen = false"
@keydown.escape="assignModalOpen = false"
    >
      <div class="w-full max-w-md rounded-lg border bg-white p-6 shadow-xl dark:bg-neutral-900" :style="{ borderColor: 'var(--color-border)' }">
        <div class="mb-4 flex items-center justify-between border-b pb-3" :style="{ borderColor: 'var(--color-border)' }">
          <h3 class="font-heading text-sm font-bold text-neutral-900 dark:text-neutral-100">
            {{ targetBooking?.assignedStaffId ? t('adminBookings.reassignStaff') : t('adminBookings.assignStaff') }}
          </h3>
          <button type="button" class="text-neutral-400 hover:text-neutral-600" @click="assignModalOpen = false" :aria-label="t('common.close')">
            <X class="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <p class="mb-3 text-xs text-neutral-500">{{ t('bk.bookingColon') }}<span class="font-mono font-bold text-neutral-700 dark:text-neutral-300">{{ targetBooking?.bookingNumber }}</span> · {{ formatDate(targetBooking?.startsAt) }} ({{ targetBooking?.durationMinSnapshot }} min)
        </p>

        <div v-if="staffPickerLoading" class="flex justify-center p-6">
          <Loader2 class="h-6 w-6 animate-spin text-primary" aria-hidden="true" />
        </div>

        <div v-else-if="!availableStaff.length" class="p-4 text-center text-xs text-neutral-400">{{ t('bk.noStaff') }}</div>

        <div v-else class="space-y-2 max-h-60 overflow-y-auto p-1">
          <label
            v-for="st in availableStaff"
            :key="st.id"
            class="flex items-center justify-between rounded-lg border p-2.5 text-xs transition-colors cursor-pointer"
            :class="[
              !st.isAvailable ? 'opacity-50 cursor-not-allowed bg-neutral-50 dark:bg-neutral-800/40' : 'hover:bg-neutral-50 dark:hover:bg-neutral-800/50',
              selectedStaffId === st.id ? 'border-primary bg-primary/5' : 'border-neutral-200 dark:border-neutral-700'
            ]"
          >
            <div class="flex items-center gap-2.5">
              <input
                v-model="selectedStaffId"
                type="radio"
                name="staff"
                :value="st.id"
                :disabled="!st.isAvailable"
                class="accent-primary"
              />
              <div>
                <p class="font-semibold text-neutral-800 dark:text-neutral-200">{{ st.name }}</p>
                <p class="text-[10px] text-neutral-400">{{ st.email }}</p>
              </div>
            </div>
            <span v-if="!st.isAvailable" class="rounded bg-rose-100 px-1.5 py-0.5 text-[9px] font-bold text-rose-700 dark:bg-rose-950 dark:text-rose-300">{{ t('bk.overlap') }}</span>
          </label>
        </div>

        <div class="mt-5 flex justify-end gap-2 border-t pt-3" :style="{ borderColor: 'var(--color-border)' }">
          <button type="button" class="h-11 rounded px-3 text-xs font-semibold text-neutral-600 hover:bg-neutral-100" @click="assignModalOpen = false">{{ t('bk.cancel') }}</button>
          <button
            type="button"
            :disabled="assigningLoading || !selectedStaffId"
            class="inline-flex h-11 items-center gap-1 rounded bg-primary px-4 text-xs font-bold text-on-primary hover:bg-primary/90 disabled:opacity-50"
            @click="submitAssign"
          >
            <span>{{ t('bk.save') }}</span>
          </button>
        </div>
      </div>
    </div>

    <!-- ── 2. STAFF CANCEL MODAL ── -->
    <div
      v-if="cancelModalOpen"
      class="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-xs"
      role="dialog"
      @click.self="cancelModalOpen = false"
@keydown.escape="cancelModalOpen = false"
    >
      <div class="w-full max-w-md rounded-lg border bg-white p-6 shadow-xl dark:bg-neutral-900" :style="{ borderColor: 'var(--color-border)' }">
        <div class="mb-4 flex items-center justify-between border-b pb-3" :style="{ borderColor: 'var(--color-border)' }">
          <h3 class="font-heading text-sm font-bold text-neutral-900 dark:text-neutral-100">{{ t('bk.cancelAssignment') }}</h3>
          <button type="button" class="text-neutral-400 hover:text-neutral-600" @click="cancelModalOpen = false" :aria-label="t('common.close')">
            <X class="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <p class="mb-3 text-xs text-neutral-600 dark:text-neutral-300">
          {{ cancelBookingIds.length }} booking(s) will be unassigned and returned to the unassigned queue. Admin will be notified.
        </p>

        <label class="block mb-4">
          <span class="mb-1 block text-xs font-semibold text-neutral-700 dark:text-neutral-300">{{ t('adminBookings.cancelStaffReason') }}</span>
          <textarea
            v-model="cancelReason"
            rows="2.5"
            placeholder="e.g. Schedule conflict, illness..."
            class="w-full rounded border bg-transparent p-2 text-xs focus:border-primary focus:outline-none"
            :style="{ borderColor: 'var(--color-border)' }"
          />
        </label>

        <div class="flex justify-end gap-2 border-t pt-3" :style="{ borderColor: 'var(--color-border)' }">
          <button type="button" class="h-11 rounded px-3 text-xs font-semibold text-neutral-600 hover:bg-neutral-100" @click="cancelModalOpen = false">{{ t('bk.keepAssigned') }}</button>
          <button
            type="button"
            :disabled="cancellingLoading"
            class="inline-flex h-11 items-center gap-1 rounded bg-rose-600 px-4 text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-50"
            @click="submitStaffCancel"
          >
            <span>{{ t('bk.confirmCancel') }}</span>
          </button>
        </div>
      </div>
    </div>

    <!-- ── 3. CANCEL BOOKING MODAL ── -->
    <div
      v-if="cancelOpen"
      class="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-xs"
      role="dialog"
      @click.self="cancelOpen = false"
@keydown.escape="cancelOpen = false"
    >
      <div class="w-full max-w-md rounded-lg border bg-white p-6 shadow-xl dark:bg-neutral-900" :style="{ borderColor: 'var(--color-border)' }">
        <div class="mb-4 flex items-center justify-between border-b pb-3" :style="{ borderColor: 'var(--color-border)' }">
          <h3 class="font-heading text-sm font-bold text-neutral-900 dark:text-neutral-100">{{ t('bk.cancelBooking') }}</h3>
          <button type="button" class="text-neutral-400 hover:text-neutral-600" @click="cancelOpen = false" :aria-label="t('common.close')">
            <X class="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <p class="mb-3 text-xs text-neutral-600 dark:text-neutral-300">
          <span class="font-mono font-bold">{{ cancelBooking?.bookingNumber }}</span>
        </p>

        <label class="block mb-4">
          <span class="mb-1 block text-xs font-semibold text-neutral-700 dark:text-neutral-300">{{ t('adminBookings.cancelStaffReason') }}</span>
          <textarea v-model="adminCancelReason" rows="2" class="w-full rounded border bg-transparent p-2 text-xs" :style="{ borderColor: 'var(--color-border)' }" />
        </label>

        <div class="flex justify-end gap-2 border-t pt-3" :style="{ borderColor: 'var(--color-border)' }">
          <button type="button" class="h-11 rounded-md px-4 text-xs font-semibold text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800" @click="cancelOpen = false">{{ t('bk.cancel') }}</button>
          <button
            type="button"
            :disabled="adminCancelling"
            class="h-11 rounded-md bg-rose-600 px-5 text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-50"
            @click="submitAdminCancel"
          >{{ t('bk.confirmCancellation') }}</button>
        </div>
      </div>
    </div>

  </div>
</template>
