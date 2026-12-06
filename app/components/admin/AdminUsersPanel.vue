<script setup lang="ts">
import {
  Check,
  Key,
  Pencil,
  Plus,
  Shield,
  Trash2,
  Users,
  X,
} from 'lucide-vue-next'

const { t, locale } = useI18n()

const ROLE_KEYS: Record<string, string> = { STAFF: 'ui.roleStaff', MANAGER: 'ui.roleManager', ADMIN: 'ui.roleAdmin' }
const roleLabel = (role: string) => (ROLE_KEYS[role] ? t(ROLE_KEYS[role]) : role)
const toast = useAdminToast()

interface AdminUserRow {
  id: string
  email: string
  name: string
  title: string | null
  role: string
  isSuper: boolean
  isActive: boolean
  lastLoginAt: string | null
  createdAt: string
  permissions: string[]
}

const { data: session } = useAdminSession()
const currentUser = computed(() => session.value?.user || null)

const fetch = useRequestFetch()
const { data, refresh, pending } = useAsyncData('admin-users', () =>
  fetch<{ users: AdminUserRow[] }>('/api/admin/users'),
)

const showModal = ref(false)
const editing = ref<AdminUserRow | null>(null)
const JOB_TITLES = [
  'Super Admin',
  'Manager',
  'Accountant',
  'Sales',
  'Social Media',
  'Provider',
  'Technical',
  'Other',
]

const form = reactive({
  name: '',
  email: '',
  password: '',
  role: 'STAFF',
  title: '',
  permissions: [] as string[],
  isActive: true,
})
const formError = ref('')
const saving = ref(false)
const deletingId = ref<string | null>(null)

function openCreate() {
  editing.value = null
  Object.assign(form, { name: '', email: '', password: '', role: 'STAFF', title: '', permissions: [], isActive: true })
  formError.value = ''
  showModal.value = true
}

function openEdit(user: AdminUserRow) {
  editing.value = user
  Object.assign(form, {
    name: user.name,
    email: user.email,
    password: '',
    role: user.role || 'STAFF',
    title: user.title || '',
    permissions: [...user.permissions],
    isActive: user.isActive,
  })
  formError.value = ''
  showModal.value = true
}

interface ResourceAction {
  key: string
  en: string
  permission: string
}

interface ResourceDef {
  group: string
  actions: ResourceAction[]
}

// Resource × action matrix. Every checkbox maps to a real backend permission
// string (shared/permissions.ts) — single-permission resources expose one
// "Manage" checkbox instead of misleading per-action boxes.
const RESOURCE_DEFS: ResourceDef[] = [
  {
    group: 'bookings',
    actions: [
      { key: 'view_all', en: 'View All', permission: 'bookings.view_all' },
      { key: 'view_own', en: 'View Own', permission: 'bookings.view_own' },
      { key: 'assign', en: 'Assign', permission: 'bookings.assign' },
      { key: 'cancel_own', en: 'Cancel Own', permission: 'bookings.cancel_own' },
      { key: 'complete', en: 'Complete', permission: 'bookings.complete' },
    ],
  },
  {
    group: 'services',
    actions: [
      { key: 'manage', en: 'Manage Services', permission: 'services.manage' },
    ],
  },
  {
    group: 'schedule',
    actions: [
      { key: 'manage', en: 'Manage Schedule', permission: 'schedule.manage' },
    ],
  },
  {
    group: 'inbox',
    actions: [
      { key: 'manage', en: 'Manage Inbox', permission: 'inbox.manage' },
    ],
  },
  {
    group: 'banners',
    actions: [
      { key: 'manage', en: 'Manage Banners', permission: 'banners.manage' },
    ],
  },
  {
    group: 'settings',
    actions: [
      { key: 'business', en: 'Clinic & Business', permission: 'settings.business' },
    ],
  },
  {
    group: 'users',
    actions: [
      { key: 'manage', en: 'Manage Users', permission: 'users.manage' },
    ],
  },
  {
    group: 'notifications',
    actions: [
      { key: 'view', en: 'View Notifications', permission: 'notifications.view' },
    ],
  },
]

const ROLE_PRESETS = [
  {
    id: 'staff',
    labelEn: 'Clinic Staff (Default)',
    role: 'STAFF',
    permissions: [],
  },
  {
    id: 'manager',
    labelEn: 'Clinic Manager',
    role: 'MANAGER',
    permissions: [],
  },
  {
    id: 'admin',
    labelEn: 'Administrator',
    role: 'ADMIN',
    permissions: [],
  },
]

function applyRolePreset(preset: typeof ROLE_PRESETS[number]) {
  form.role = preset.role
  form.permissions = [...preset.permissions]
}

function togglePermission(p: string) {
  const i = form.permissions.indexOf(p)
  if (i >= 0) form.permissions.splice(i, 1)
  else form.permissions.push(p)
}

function toggleGroup(perms: readonly string[]) {
  const allSelected = perms.every(p => form.permissions.includes(p))
  if (allSelected) {
    form.permissions = form.permissions.filter(p => !perms.includes(p))
  }
  else {
    perms.forEach((p) => {
      if (!form.permissions.includes(p)) form.permissions.push(p)
    })
  }
}

function toggleResourceGroup(res: ResourceDef) {
  toggleGroup(res.actions.map(a => a.permission))
}

function groupSelectedCount(res: ResourceDef) {
  return res.actions.filter(a => form.permissions.includes(a.permission)).length
}

async function save() {
  saving.value = true
  formError.value = ''
  try {
    if (editing.value) {
      await $fetch(`/api/admin/users/${editing.value.id}`, {
        method: 'PUT',
        body: {
          name: form.name.trim(),
          title: form.title || null,
          role: form.role,
          isActive: form.isActive,
          permissions: form.permissions,
        },
      })
    }
    else {
      await $fetch('/api/admin/users', {
        method: 'POST',
        body: {
          name: form.name.trim(),
          email: form.email.trim(),
          password: form.password,
          role: form.role,
          title: form.title || null,
          permissions: form.permissions,
        },
      })
    }
    showModal.value = false
    await refresh()
    toast.success(
      editing.value
        ? (t('usr.updated'))
        : (t('usr.created')),
      `Account for "${form.name}" saved.`,
    )
  }
  catch (e: any) {
    formError.value = e?.data?.message || t('usr.saveFailed')
    toast.error(
      t('usr.saveFailed'),
      formError.value,
    )
  }
  finally {
    saving.value = false
  }
}

const { confirm: confirmDialog } = useAdminConfirm()

async function removeUser(user: AdminUserRow) {
  const ok = await confirmDialog({
    title: `Delete administrator "${user.name}"?`,
    message: t('usr.cannotUndo'),
  })
  if (!ok) return
  deletingId.value = user.id
  try {
    await $fetch(`/api/admin/users/${user.id}`, { method: 'DELETE' })
    await refresh()
    toast.success(
      t('usr.deleted'),
      `Account for "${user.name}" deleted.`,
    )
  }
  catch (e: any) {
    toast.error(
      t('usr.deleteFailed'),
      e?.data?.message || t('usr.deleteFailed'),
    )
  }
  finally {
    deletingId.value = null
  }
}

function formatDate(d: string | null) {
  if (!d) return '-'
  return new Date(d).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function getUserInitials(name: string) {
  return name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
}

const PERM_KEYS: Record<string, string> = {
  'bookings.view_all': 'bookingsViewAll',
  'bookings.view_own': 'bookingsViewOwn',
  'bookings.assign': 'bookingsAssign',
  'bookings.cancel_own': 'bookingsCancelOwn',
  'bookings.complete': 'bookingsComplete',
  'services.manage': 'servicesManage',
  'schedule.manage': 'scheduleManage',
  'inbox.manage': 'inboxManage',
  'banners.manage': 'bannersManage',
  'settings.business': 'settingsBusiness',
  'users.manage': 'usersManage',
  'notifications.view': 'notificationsView',
}
function permLabel(permission: string) {
  const key = PERM_KEYS[permission]
  return key ? t('usr.perm.' + key) : permission
}

const JOB_TITLE_KEYS: Record<string, string> = {
  'Super Admin': 'superAdmin',
  'Manager': 'manager',
  'Accountant': 'accountant',
  'Sales': 'sales',
  'Social Media': 'socialMedia',
  'Provider': 'provider',
  'Technical': 'technical',
  'Other': 'other',
}
function jobTitleLabel(title: string) {
  const key = JOB_TITLE_KEYS[title]
  return key ? t('usr.job.' + key) : title
}

const groupLabels: Record<string, { en: string, ar: string }> = {
  bookings: { en: 'Clinic Bookings', ar: 'حجوزات العيادة' },
  services: { en: 'Services', ar: 'الخدمات' },
  schedule: { en: 'Working Hours', ar: 'ساعات العمل' },
  products: { en: 'Products Management', ar: 'إدارة المنتجات' },
  categories: { en: 'Catalog Categories', ar: 'إدارة الأقسام' },
  inbox: { en: 'Contact Inbox', ar: 'صندوق الوارد' },
  banners: { en: 'Banners & Announcements', ar: 'البنرات والإعلانات' },
  settings: { en: 'Settings (Business, Meta)', ar: 'الإعدادات' },
  users: { en: 'User Management', ar: 'إدارة المستخدمين' },
  notifications: { en: 'Notifications', ar: 'الإشعارات' },
  expenses: { en: 'Expenses', ar: 'المصروفات' },
}

const inputCls = 'h-10 w-full rounded-md border bg-white px-3 text-xs transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 dark:bg-bg'
</script>

<template>
  <div>
    <!-- Toolbar -->
    <div class="mb-4 flex items-center justify-between gap-3">
      <p class="text-xs text-neutral-500 dark:text-neutral-400">
        {{ t('usr.subtitle') }}
      </p>
      <button
        type="button"
        class="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-md bg-primary px-4 text-xs font-semibold text-on-primary shadow-xs transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        @click="openCreate"
      >
        <Plus class="h-4 w-4" aria-hidden="true" />
        <span>{{ t('usr.addUser') }}</span>
      </button>
    </div>

    <!-- Users Table Card -->
    <div class="overflow-hidden rounded-md border bg-white shadow-xs dark:bg-neutral-900" :style="{ borderColor: 'var(--color-border)' }">
      <div class="overflow-x-auto">
        <table class="w-full min-w-[760px] text-start text-sm">
          <thead class="sticky top-0 z-10">
            <tr class="border-b bg-neutral-50/75 text-[11px] font-semibold uppercase tracking-wider text-neutral-500 dark:bg-neutral-800/40 dark:text-neutral-400" :style="{ borderColor: 'var(--color-border)' }">
              <th scope="col" class="px-4 py-3 text-start">{{ t('usr.adminUser') }}</th>
              <th scope="col" class="px-4 py-3 text-start">{{ t('usr.email') }}</th>
              <th scope="col" class="px-4 py-3 text-start">{{ t('usr.jobTitle') }}</th>
              <th scope="col" class="px-4 py-3 text-start">{{ t('usr.rolePerms') }}</th>
              <th scope="col" class="px-4 py-3 text-start">{{ t('usr.lastLogin') }}</th>
              <th scope="col" class="px-4 py-3 text-center">{{ t('usr.status') }}</th>
              <th scope="col" class="px-4 py-3 text-end">{{ t('usr.actions') }}</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-neutral-100 dark:divide-neutral-800/60">
            <tr
              v-for="user in data?.users || []"
              :key="user.id"
              class="transition-colors even:bg-neutral-50/50 even:dark:bg-neutral-800/30 hover:bg-neutral-50/60 dark:hover:bg-neutral-800/40"
              :class="{ 'opacity-60': !user.isActive }"
            >
              <!-- Name & Avatar -->
              <td class="px-4 py-3">
                <div class="flex items-center gap-3">
                  <div
                    class="flex h-11 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold shadow-xs"
                    :class="user.isSuper ? 'bg-primary text-on-primary' : 'bg-neutral-600 text-white'"
                  >
                    {{ getUserInitials(user.name) }}
                  </div>
                  <div>
                    <div class="flex items-center gap-2">
                      <span class="font-semibold text-neutral-900 dark:text-neutral-100">{{ user.name }}</span>
                      <span
                        v-if="user.isSuper"
                        class="rounded-full bg-primary/20 px-2 py-0.2 text-[10px] font-bold tracking-wide text-primary"
                      >{{ t('usr.superAdmin') }}</span>
                      <span
                        v-else
                        class="rounded-full bg-neutral-100 px-2 py-0.5 text-[10px] font-bold text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300"
                      >
                        {{ roleLabel(user.role) }}
                      </span>
                    </div>
                  </div>
                </div>
              </td>

              <!-- Email -->
              <td class="px-4 py-3 font-mono text-xs text-neutral-600 dark:text-neutral-400">
                {{ user.email }}
              </td>

              <!-- Job Title -->
              <td class="px-4 py-3">
                <span v-if="user.title" class="inline-block rounded-md bg-neutral-100 px-2 py-0.5 text-xs font-medium text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300">
                  {{ user.title }}
                </span>
                <span v-else class="text-xs text-neutral-400">—</span>
              </td>

              <!-- Permissions -->
              <td class="px-4 py-3">
                <span
                  v-if="user.isSuper"
                  class="inline-flex items-center gap-1 rounded-md bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary border border-primary/20 dark:bg-primary/10 dark:text-primary dark:border-primary/20"
                >
                  <Shield class="h-3 w-3 text-primary" aria-hidden="true" />
                  <span>{{ t('usr.fullAccess') }}</span>
                </span>
                <span
                  v-else
                  class="inline-flex items-center gap-1 rounded-md bg-neutral-100 px-2 py-0.5 text-xs font-medium text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300"
                >
                  <Key class="h-3 w-3 text-neutral-400" aria-hidden="true" />
                  <span>{{ user.permissions.length }} {{ t('ui.permissionsCount') }}</span>
                </span>
              </td>

              <!-- Last Login -->
              <td class="px-4 py-3 text-xs text-neutral-500 dark:text-neutral-400">
                {{ formatDate(user.lastLoginAt) }}
              </td>

              <!-- Active Status -->
              <td class="px-4 py-3 text-center">
                <AdminStatusBadge :status="user.isActive ? ('Active') : ('Inactive')" size="sm" />
              </td>

              <!-- Actions -->
              <td class="px-4 py-3 text-end">
                <div v-if="!user.isSuper" class="flex items-center justify-end gap-1">
                  <button
                    type="button"
                    :title="'Edit'"
                    :aria-label="'Edit'"
                    class="inline-flex h-11 w-8 items-center justify-center rounded text-primary transition-colors hover:bg-primary/10 dark:text-neutral-400 dark:hover:bg-neutral-950/50"
                    @click="openEdit(user)"
                  >
                    <Pencil class="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    :disabled="deletingId === user.id"
                    :title="'Delete'"
                    :aria-label="'Delete'"
                    class="inline-flex h-11 w-8 items-center justify-center rounded text-rose-600 transition-colors hover:bg-rose-50 disabled:opacity-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
                    @click="removeUser(user)"
                  >
                    <Trash2 class="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
                <span v-else class="text-xs text-neutral-400">-</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-if="pending && !data?.users?.length" class="p-8 text-center text-xs text-neutral-400">
        {{ t('usr.loading') }}
      </div>
      <div v-else-if="!data?.users?.length" class="p-8">
        <AdminEmptyState
          :title="'No admin users found'"
          :description="'Create administrative accounts with specific role permissions.'"
          :icon="Users"
        />
      </div>
    </div>

    <!-- Modal for Create / Edit Admin User -->
    <div
      v-if="showModal"
      class="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      @click.self="showModal = false"
@keydown.escape="showModal = false"
    >
      <div
        class="my-8 max-h-[90vh] w-full max-w-[540px] overflow-y-auto rounded-lg border bg-white p-6 shadow-xl dark:bg-neutral-900"
        :style="{ borderColor: 'var(--color-border)' }"
      >
        <!-- Modal Header -->
        <div class="mb-5 flex items-center justify-between border-b pb-4" :style="{ borderColor: 'var(--color-border)' }">
          <div>
            <h2 class="font-heading text-lg font-bold text-neutral-900 dark:text-neutral-100">
              {{ editing ? ('Edit Administrator') : ('Add Administrator') }}
            </h2>
            <p class="text-xs text-neutral-500 dark:text-neutral-400">
              {{ t('usr.subtitle') }}
            </p>
          </div>
          <button
            type="button"
            class="flex h-11 w-8 items-center justify-center rounded-md text-neutral-400 hover:bg-neutral-100 hover:text-neutral-600 dark:hover:bg-neutral-800 dark:hover:text-neutral-200"
            :aria-label="t('common.close')"
            @click="showModal = false"
          >
            <X class="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <!-- Error Banner -->
        <div
          v-if="formError"
          role="alert"
          class="mb-4 rounded-md border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-300"
        >
          {{ formError }}
        </div>

        <!-- Form Fields -->
        <div class="space-y-4">
          <label class="block">
            <span class="mb-1 block text-xs font-semibold text-neutral-700 dark:text-neutral-300">{{ t('usr.fullName') }}</span>
            <input v-model="form.name" type="text" required placeholder="e.g. Ahmed Ali" :class="inputCls" :style="{ borderColor: 'var(--color-border)' }" />
          </label>

          <label v-if="!editing" class="block">
            <span class="mb-1 block text-xs font-semibold text-neutral-700 dark:text-neutral-300">{{ t('usr.emailAddress') }}</span>
            <input v-model="form.email" type="email" required placeholder="you@clinic.com" :class="inputCls" :style="{ borderColor: 'var(--color-border)' }" />
          </label>

          <!-- Role -->
          <label class="block">
            <span class="mb-1 block text-xs font-semibold text-neutral-700 dark:text-neutral-300">{{ t('usr.role') }}</span>
            <select
              v-model="form.role"
              :disabled="!!editing && editing.id === currentUser?.userId"
              :class="inputCls"
              :style="{ borderColor: 'var(--color-border)' }"
            >
              <option value="STAFF">{{ t('ui.roleStaff') }}</option>
              <option value="MANAGER">{{ t('ui.roleManager') }}</option>
              <option value="ADMIN">{{ t('ui.roleAdmin') }}</option>
            </select>
            <span class="mt-1 block text-[11px] text-neutral-400">
              Role defines default permissions. Checkboxes below add extra grants.
              <span v-if="editing && editing.id === currentUser?.userId" class="text-primary block">
                (You cannot change your own role)
              </span>
            </span>
          </label>

          <!-- Job Title (right after email) -->
          <label class="block">
            <span class="mb-1 block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
              {{ t('usr.jobTitle') }}
            </span>
            <select v-model="form.title" :class="inputCls" :style="{ borderColor: 'var(--color-border)' }">
              <option value="">{{ t('usr.selectTitle') }}</option>
              <option v-for="jt in JOB_TITLES" :key="jt" :value="jt">{{ jobTitleLabel(jt) }}</option>
            </select>
            <span class="mt-1 block text-xs text-neutral-400">
              {{ t('ui.jobTitleNote') }}
            </span>
          </label>

          <label v-if="!editing" class="block">
            <span class="mb-1 block text-xs font-semibold text-neutral-700 dark:text-neutral-300">{{ t('usr.password') }}</span>
            <input v-model="form.password" type="password" required minlength="8" placeholder="••••••••" :class="inputCls" :style="{ borderColor: 'var(--color-border)' }" />
          </label>

          <div v-if="editing" class="pt-1">
            <label class="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-neutral-700 dark:text-neutral-300" :class="{ 'opacity-50 cursor-not-allowed': editing.id === currentUser?.userId }">
              <input v-model="form.isActive" type="checkbox" :disabled="editing.id === currentUser?.userId" class="h-4 w-4 rounded accent-primary" />
              <span>{{ t('usr.activeHint') }}</span>
            </label>
            <span v-if="editing.id === currentUser?.userId" class="text-primary text-[11px] block mt-0.5">
              (You cannot deactivate yourself)
            </span>
          </div>

          <!-- Role Presets Shortcuts -->
          <div class="border-t pt-4" :style="{ borderColor: 'var(--color-border)' }">
            <span class="mb-2 block text-xs font-bold text-neutral-800 dark:text-neutral-200">
              {{ t('usr.presets') }}
            </span>
            <div class="flex flex-wrap gap-2">
              <button
                v-for="preset in ROLE_PRESETS"
                :key="preset.id"
                type="button"
                class="inline-flex items-center gap-1.5 rounded-md border border-neutral-200 bg-white px-3 py-1.5 text-xs font-semibold text-neutral-700 shadow-xs transition-colors hover:border-primary hover:bg-primary/10 hover:text-primary dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:border-neutral-400 dark:hover:text-neutral-300"
                @click="applyRolePreset(preset)"
              >
                <span>{{ t('usr.preset.' + preset.id) }}</span>
              </button>
            </div>
          </div>

          <!-- Granular Permissions Matrix (RTL Safe) -->
          <div class="border-t pt-4" :style="{ borderColor: 'var(--color-border)' }">
            <div class="mb-2 flex items-center justify-between">
              <span class="block text-xs font-bold text-neutral-800 dark:text-neutral-200">
                {{ t('usr.assignedPerms') }}
              </span>
              <span class="text-[11px] text-neutral-400">
                {{ form.permissions.length }} selected
              </span>
            </div>
            <p class="mb-2 rounded-md bg-neutral-50 px-2.5 py-1.5 text-[11px] leading-relaxed text-primary dark:bg-neutral-950/40 dark:text-neutral-300">
              {{ t('ui.permNote') }}
            </p>

            <div class="space-y-2.5">
              <div
                v-for="res in RESOURCE_DEFS"
                :key="res.group"
                class="rounded-md border bg-neutral-50/50 p-3 dark:bg-neutral-800/30"
                :style="{ borderColor: 'var(--color-border)' }"
              >
                <div class="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <div class="flex min-w-0 items-center justify-between gap-2 sm:w-44 sm:shrink-0">
                    <span class="truncate text-[11px] font-bold uppercase tracking-wider text-neutral-700 dark:text-neutral-300">
                      {{ groupLabels[res.group] ? (locale === 'ar' ? groupLabels[res.group].ar : groupLabels[res.group].en) : res.group }}
                    </span>
                    <button
                      type="button"
                      class="shrink-0 text-[10px] font-semibold text-primary hover:underline dark:text-neutral-400"
                      @click="toggleResourceGroup(res)"
                    >
                      {{ groupSelectedCount(res) === res.actions.length ? ('Deselect all') : ('Select all') }}
                    </button>
                  </div>

                  <!-- Standard action checkboxes (View / Create / Update / Delete) -->
                  <div class="flex flex-1 flex-wrap gap-2">
                    <label
                      v-for="a in res.actions"
                      :key="a.key"
                      class="inline-flex cursor-pointer items-center gap-1.5 rounded border px-2.5 py-1 text-xs transition-colors select-none"
                      :class="[
                        form.permissions.includes(a.permission)
                          ? 'border-primary bg-primary/10 text-primary font-semibold dark:border-neutral-500 dark:text-neutral-300'
                          : 'border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-400'
                      ]"
                      :title="a.permission"
                    >
                      <input
                        type="checkbox"
                        :checked="form.permissions.includes(a.permission)"
                        class="hidden"
                        @change="togglePermission(a.permission)"
                      />
                      <Check v-if="form.permissions.includes(a.permission)" class="h-3 w-3" aria-hidden="true" />
                      <span>{{ permLabel(a.permission) }}</span>
                    </label>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Modal Footer -->
        <div class="mt-6 flex items-center justify-end gap-2.5 border-t pt-4" :style="{ borderColor: 'var(--color-border)' }">
          <button
            type="button"
            class="h-11 rounded-md border px-4 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
            @click="showModal = false"
          >
            {{ t('usr.cancel') }}
          </button>
          <button
            type="button"
            :disabled="saving"
            class="inline-flex h-11 items-center gap-1.5 rounded-md bg-primary px-5 text-xs font-semibold text-on-primary shadow-xs hover:bg-primary/90 disabled:opacity-50"
            @click="save"
          >
            <span>{{ saving ? ('Saving…') : ('Save User') }}</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
