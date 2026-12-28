<script setup lang="ts">
definePageMeta({ layout: 'admin2', middleware: 'admin-auth', perm: 'MANAGE_STAFF' })

interface RoleRow { id: string; name: string; description: string | null; isSystem: boolean; userCount: number; permissions: string[] }
interface UserRow { id: string; email: string; fullName: string; isActive: boolean; lastLoginAt: string | null; role: { id: string; name: string } }

const api = useApi()
const { t, locale: adminLocale, formatDate, num, errorText, roleName } = useAdminI18n()

// Each dashboard page names itself in the browser tab.
useHead({ title: () => `${t('stTitle')} · ${t('brand')}` })
const { errors, check, clear: clearErrors, focusFirst } = useAdminFormErrors()
const userFormEl = ref<HTMLFormElement | null>(null)
const roleFormEl = ref<HTMLFormElement | null>(null)
const { can, user: me } = useAdminAuth()

const users = ref<UserRow[]>([])
const roles = ref<RoleRow[]>([])
const allPermissions = ref<string[]>([])
const loading = ref(true)
const error = ref('')
const saving = ref(false)

const editingUser = ref<Partial<UserRow> & { password?: string } | null>(null)
const editingRole = ref<{ id?: string; name: string; description: string; permissions: string[] } | null>(null)

async function load() {
  loading.value = true
  error.value = ''
  try {
    const [u, r] = await Promise.all([
      api.get<{ users: UserRow[] }>('/admin/staff/users'),
      api.get<{ roles: RoleRow[]; permissions: string[] }>('/admin/staff/roles'),
    ])
    users.value = u.users
    roles.value = r.roles
    // The audit log page was removed from the dashboard, so its permission is
    // no longer offered here. The API keeps enforcing it.
    allPermissions.value = r.permissions.filter(
      (permission) => permission !== 'VIEW_AUDIT_LOGS' && permission !== 'MANAGE_MARKETING',
    )
  } catch (err) {
    error.value = errorText(err)
  } finally {
    loading.value = false
  }
}

function newUser() {
  clearErrors()
  // A new member is almost always front desk, so Receptionist is the default
  // rather than whichever role happens to sort first (that was Owner).
  const preset = roles.value.find((r) => r.name === 'RECEPTIONIST') ?? roles.value[0]
  editingUser.value = { fullName: '', email: '', password: '', isActive: true, role: preset ? { id: preset.id, name: preset.name } : undefined }
}

function editUser(row: UserRow) {
  clearErrors()
  editingUser.value = { ...row, password: '' }
}

async function saveUser() {
  if (!editingUser.value) return
  const ok = check({
    fullName: { value: editingUser.value.fullName, label: t('stFullName') },
    email: { value: editingUser.value.email, label: t('stEmail'), kind: 'email' },
    password: {
      value: editingUser.value.id && !editingUser.value.password ? 'unchanged' : editingUser.value.password,
      label: t('stPassword'),
      kind: 'password',
      minLength: editingUser.value.id ? undefined : 10,
    },
  })
  if (!ok) {
    await focusFirst(userFormEl.value)
    return
  }
  saving.value = true
  error.value = ''
  try {
    const payload: Record<string, unknown> = {
      fullName: editingUser.value.fullName,
      email: editingUser.value.email,
      roleId: editingUser.value.role?.id,
      isActive: editingUser.value.isActive,
    }
    if (editingUser.value.password) payload.password = editingUser.value.password
    if (editingUser.value.id) await api.patch(`/admin/staff/users/${editingUser.value.id}`, payload)
    else await api.post('/admin/staff/users', payload)
    editingUser.value = null
    await load()
  } catch (err) {
    error.value = errorText(err)
  } finally {
    saving.value = false
  }
}

async function removeUser(row: UserRow) {
  if (!confirm(`${t('stDeleteUserAsk')} ${row.fullName}؟ ${t('stDeleteUserNote')}`)) return
  try {
    await api.del(`/admin/staff/users/${row.id}`)
    await load()
  } catch (err) {
    error.value = errorText(err)
  }
}

function newRole() {
  clearErrors()
  editingRole.value = { name: '', description: '', permissions: ['VIEW_DASHBOARD', 'VIEW_APPOINTMENTS'] }
}

function editRole(row: RoleRow) {
  clearErrors()
  editingRole.value = { id: row.id, name: row.name, description: row.description ?? '', permissions: [...row.permissions] }
}

async function saveRole() {
  if (!editingRole.value) return
  const ok = check({ name: { value: editingRole.value.name, label: t('stName') } })
  if (!ok) {
    await focusFirst(roleFormEl.value)
    return
  }
  saving.value = true
  error.value = ''
  try {
    const payload = { name: editingRole.value.name, description: editingRole.value.description || null, permissions: editingRole.value.permissions }
    if (editingRole.value.id) await api.patch(`/admin/staff/roles/${editingRole.value.id}`, payload)
    else await api.post('/admin/staff/roles', payload)
    editingRole.value = null
    await load()
  } catch (err) {
    error.value = errorText(err)
  } finally {
    saving.value = false
  }
}

async function removeRole(row: RoleRow) {
  if (!confirm(`${t('stDeleteRoleAsk')} ${row.name}؟`)) return
  try {
    await api.del(`/admin/staff/roles/${row.id}`)
    await load()
  } catch (err) {
    error.value = errorText(err)
  }
}

onMounted(load)
</script>

<template>
  <div class="space-y-6">
    <header class="adm-page-head items-center">
      <div>
        <h1 class="adm-page-title">{{ t('stTitle') }}</h1>
        <p class="adm-page-sub">{{ t('stSub') }}</p>
      </div>
      <button v-if="can('MANAGE_STAFF')" class="adm-btn adm-btn--primary" @click="newUser">{{ t('stNew') }}</button>
    </header>

    <p v-if="error" class="adm-alert adm-alert--error mb-3">{{ error }}</p>
    <AdminSkeleton v-if="loading" variant="table" :rows="4" :columns="5" />

    <section class="adm-card overflow-x-auto">
      <table class="adm-table">
        <thead><tr><th>{{ t('stName') }}</th><th>{{ t('stEmail') }}</th><th>{{ t('stRole') }}</th><th>{{ t('stLastLogin') }}</th><th>{{ t('stStatus') }}</th><th /></tr></thead>
        <tbody>
          <tr v-for="row in users" :key="row.id">
            <td class="font-semibold" :data-label="t('stName')">{{ row.fullName }}</td>
            <td dir="ltr" :data-label="t('stEmail')">{{ row.email }}</td>
            <td :data-label="t('stRole')">{{ roleName(row.role.name) }}</td>
            <td class="text-xs adm-muted" :data-label="t('stLastLogin')">{{ row.lastLoginAt ? formatDate(row.lastLoginAt) : '—' }}</td>
            <td :data-label="t('stStatus')">
              <span class="adm-badge" :class="row.isActive ? 'adm-badge--confirmed' : 'adm-tint adm-muted'">
                {{ row.isActive ? t('activeStatus') : t('disabledStatus') }}
              </span>
            </td>
            <td class="text-end" data-label="">
              <button v-if="can('MANAGE_STAFF')" class="adm-btn !px-2.5 !py-1 text-xs" @click="editUser(row)">{{ t('stEdit') }}</button>
              <button
                v-if="can('MANAGE_STAFF') && row.role.name !== 'OWNER' && row.id !== me?.id"
                class="adm-btn adm-btn--danger ms-1 !px-2.5 !py-1 text-xs"
                @click="removeUser(row)"
              >{{ t('stDelete') }}</button>
            </td>
          </tr>
        </tbody>
      </table>
    </section>

    <section class="adm-card p-4">
      <div class="mb-3 flex items-center justify-between">
        <h2 class="font-bold">{{ t('stRoles') }}</h2>
        <button v-if="can('MANAGE_ROLES')" class="adm-btn" @click="newRole">{{ t('stNewRole') }}</button>
      </div>
      <ul class="space-y-2 text-sm">
        <li v-for="role in roles" :key="role.id" class="flex flex-wrap items-center gap-2 border-b adm-line-soft pb-2 last:border-0">
          <span class="font-semibold">{{ roleName(role.name) }}</span>
          <span class="text-xs adm-muted">{{ num(role.userCount) }} {{ t('stStaffWord') }} · {{ num(role.permissions.length) }} {{ t('stPermWord') }}</span>
          <span v-if="role.isSystem" class="adm-badge adm-tint adm-muted">{{ t('stBuiltIn') }}</span>
          <div class="ms-auto flex gap-1">
            <button v-if="can('MANAGE_ROLES') && role.name !== 'OWNER'" class="adm-btn !px-2 !py-0.5 text-xs" @click="editRole(role)">{{ t('stEdit') }}</button>
            <button v-if="can('MANAGE_ROLES') && !role.isSystem" class="adm-btn adm-btn--danger !px-2 !py-0.5 text-xs" @click="removeRole(role)">{{ t('stDelete') }}</button>
          </div>
        </li>
      </ul>
    </section>

    <!-- user modal -->
    <div v-if="editingUser" class="adm-modal-backdrop flex items-center justify-center p-4" @click.self="editingUser = null">
      <form ref="userFormEl" class="adm-modal w-full max-w-[460px] p-6" novalidate @submit.prevent="saveUser">
        <h2 class="mb-4 text-lg font-bold">{{ editingUser.id ? t('stEditUser') : t('stNewUserTitle') }}</h2>
        <label class="adm-label">{{ t('stFullName') }} *</label>
        <input v-model="editingUser.fullName" class="adm-input" :class="{ 'is-invalid': errors.fullName, 'mb-3': !errors.fullName }" data-field="fullName">
        <p v-if="errors.fullName" class="adm-field-error mb-3" role="alert">{{ errors.fullName }}</p>
        <label class="adm-label">{{ t('stEmail') }} *</label>
        <input v-model="editingUser.email" class="adm-input" :class="{ 'is-invalid': errors.email, 'mb-3': !errors.email }" data-field="email" type="email">
        <p v-if="errors.email" class="adm-field-error mb-3" role="alert">{{ errors.email }}</p>
        <label class="adm-label">{{ editingUser.id ? t('stNewPassword') : t('stPassword') }} <span v-if="!editingUser.id">*</span></label>
        <input v-model="editingUser.password" class="adm-input" :class="{ 'is-invalid': errors.password, 'mb-3': !errors.password }" data-field="password" type="password">
        <p v-if="errors.password" class="adm-field-error mb-3" role="alert">{{ errors.password }}</p>
        <label class="adm-label">{{ t('stRole') }} *</label>
        <select v-model="editingUser.role" class="adm-input mb-3">
          <option v-for="role in roles" :key="role.id" :value="{ id: role.id, name: role.name }">{{ roleName(role.name) }}</option>
        </select>
        <label class="mb-3 flex items-center gap-2 text-sm font-semibold">
          <input v-model="editingUser.isActive" type="checkbox"> {{ t('activeStatus') }}
        </label>
        <div class="flex justify-end gap-2">
          <button type="button" class="adm-btn" @click="editingUser = null">{{ t('apCancel') }}</button>
          <button type="submit" class="adm-btn adm-btn--primary" :disabled="saving">{{ saving ? t('svcSaving') : t('svcSave') }}</button>
        </div>
      </form>
    </div>

    <!-- role modal -->
    <div v-if="editingRole" class="adm-modal-backdrop flex items-center justify-center p-4" @click.self="editingRole = null">
      <form ref="roleFormEl" class="adm-modal w-full max-w-[520px] p-6" novalidate @submit.prevent="saveRole">
        <h2 class="mb-4 text-lg font-bold">{{ editingRole.id ? t('stEditRole') : t('stNewRoleTitle') }}</h2>
        <label class="adm-label">{{ t('stName') }}</label>
        <input v-model="editingRole.name" class="adm-input" :class="{ 'is-invalid': errors.name, 'mb-3': !errors.name }" data-field="name">
        <p v-if="errors.name" class="adm-field-error mb-3" role="alert">{{ errors.name }}</p>
        <label class="adm-label">{{ t('stDescription') }}</label>
        <input v-model="editingRole.description" class="adm-input mb-3">
        <label class="adm-label">{{ t('stPermissions') }}</label>
        <div class="grid max-h-[220px] grid-cols-1 gap-1 overflow-auto rounded border adm-line-soft p-3 text-sm">
          <label v-for="permission in allPermissions" :key="permission" class="flex items-center gap-2">
            <input v-model="editingRole.permissions" type="checkbox" :value="permission"> {{ permission }}
          </label>
        </div>
        <div class="mt-4 flex justify-end gap-2">
          <button type="button" class="adm-btn" @click="editingRole = null">{{ t('apCancel') }}</button>
          <button type="submit" class="adm-btn adm-btn--primary" :disabled="saving">{{ saving ? t('svcSaving') : t('svcSave') }}</button>
        </div>
      </form>
    </div>
  </div>
</template>
