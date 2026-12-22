<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin-auth' })

interface RoleRow { id: string; name: string; description: string | null; isSystem: boolean; userCount: number; permissions: string[] }
interface UserRow { id: string; email: string; fullName: string; isActive: boolean; lastLoginAt: string | null; role: { id: string; name: string } }

const api = useApi()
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
    allPermissions.value = r.permissions
  } catch (err) {
    error.value = (err as Error).message
  } finally {
    loading.value = false
  }
}

function newUser() {
  editingUser.value = { fullName: '', email: '', password: '', isActive: true, role: roles.value[0] ? { id: roles.value[0].id, name: roles.value[0].name } : undefined }
}

function editUser(row: UserRow) {
  editingUser.value = { ...row, password: '' }
}

async function saveUser() {
  if (!editingUser.value) return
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
    error.value = (err as Error).message
  } finally {
    saving.value = false
  }
}

async function removeUser(row: UserRow) {
  if (!confirm(`Delete ${row.fullName}? Their sessions end immediately.`)) return
  try {
    await api.del(`/admin/staff/users/${row.id}`)
    await load()
  } catch (err) {
    error.value = (err as Error).message
  }
}

function newRole() {
  editingRole.value = { name: '', description: '', permissions: ['VIEW_DASHBOARD', 'VIEW_APPOINTMENTS'] }
}

function editRole(row: RoleRow) {
  editingRole.value = { id: row.id, name: row.name, description: row.description ?? '', permissions: [...row.permissions] }
}

async function saveRole() {
  if (!editingRole.value) return
  saving.value = true
  error.value = ''
  try {
    const payload = { name: editingRole.value.name, description: editingRole.value.description || null, permissions: editingRole.value.permissions }
    if (editingRole.value.id) await api.patch(`/admin/staff/roles/${editingRole.value.id}`, payload)
    else await api.post('/admin/staff/roles', payload)
    editingRole.value = null
    await load()
  } catch (err) {
    error.value = (err as Error).message
  } finally {
    saving.value = false
  }
}

async function removeRole(row: RoleRow) {
  if (!confirm(`Delete role ${row.name}?`)) return
  try {
    await api.del(`/admin/staff/roles/${row.id}`)
    await load()
  } catch (err) {
    error.value = (err as Error).message
  }
}

onMounted(load)
</script>

<template>
  <div class="space-y-6">
    <header class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold">Staff &amp; roles</h1>
        <p class="text-sm text-ink-muted">Permissions are enforced on the server, not just hidden in the interface.</p>
      </div>
      <button v-if="can('MANAGE_STAFF')" class="adm-btn adm-btn--primary" @click="newUser">New staff member</button>
    </header>

    <p v-if="error" class="rounded border border-[#f0c9c6] bg-[#FDECEA] p-3 text-sm text-[#8a1c14]">{{ error }}</p>
    <p v-if="loading" class="text-sm text-ink-muted">Loading…</p>

    <section class="adm-card overflow-x-auto">
      <table class="adm-table">
        <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Last login</th><th>Status</th><th /></tr></thead>
        <tbody>
          <tr v-for="row in users" :key="row.id">
            <td class="font-semibold">{{ row.fullName }}</td>
            <td dir="ltr">{{ row.email }}</td>
            <td>{{ row.role.name }}</td>
            <td class="text-xs text-ink-muted">{{ row.lastLoginAt ? new Date(row.lastLoginAt).toLocaleString() : '—' }}</td>
            <td>
              <span class="adm-badge" :class="row.isActive ? 'bg-[#D8F0E0] text-[#14532d]' : 'bg-sand text-ink-muted'">
                {{ row.isActive ? 'Active' : 'Disabled' }}
              </span>
            </td>
            <td class="text-end">
              <button v-if="can('MANAGE_STAFF')" class="adm-btn !px-2.5 !py-1 text-xs" @click="editUser(row)">Edit</button>
              <button
                v-if="can('MANAGE_STAFF') && row.role.name !== 'OWNER' && row.id !== me?.id"
                class="adm-btn adm-btn--danger ms-1 !px-2.5 !py-1 text-xs"
                @click="removeUser(row)"
              >Delete</button>
            </td>
          </tr>
        </tbody>
      </table>
    </section>

    <section class="adm-card p-4">
      <div class="mb-3 flex items-center justify-between">
        <h2 class="font-bold">Roles</h2>
        <button v-if="can('MANAGE_ROLES')" class="adm-btn" @click="newRole">New role</button>
      </div>
      <ul class="space-y-2 text-sm">
        <li v-for="role in roles" :key="role.id" class="flex flex-wrap items-center gap-2 border-b border-line pb-2 last:border-0">
          <span class="font-semibold">{{ role.name }}</span>
          <span class="text-xs text-ink-muted">{{ role.userCount }} staff · {{ role.permissions.length }} permissions</span>
          <span v-if="role.isSystem" class="adm-badge bg-sand text-ink-muted">built-in</span>
          <div class="ms-auto flex gap-1">
            <button v-if="can('MANAGE_ROLES') && role.name !== 'OWNER'" class="adm-btn !px-2 !py-0.5 text-xs" @click="editRole(role)">Edit</button>
            <button v-if="can('MANAGE_ROLES') && !role.isSystem" class="adm-btn adm-btn--danger !px-2 !py-0.5 text-xs" @click="removeRole(role)">Delete</button>
          </div>
        </li>
      </ul>
    </section>

    <!-- user modal -->
    <div v-if="editingUser" class="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4" @click.self="editingUser = null">
      <form class="adm-card w-full max-w-[460px] p-5" @submit.prevent="saveUser">
        <h2 class="mb-4 text-lg font-bold">{{ editingUser.id ? 'Edit staff member' : 'New staff member' }}</h2>
        <label class="adm-label">Full name</label>
        <input v-model="editingUser.fullName" class="adm-input mb-3" required>
        <label class="adm-label">Email</label>
        <input v-model="editingUser.email" class="adm-input mb-3" type="email" required>
        <label class="adm-label">{{ editingUser.id ? 'New password (leave empty to keep)' : 'Password' }}</label>
        <input v-model="editingUser.password" class="adm-input mb-3" type="password" :required="!editingUser.id" minlength="10">
        <label class="adm-label">Role</label>
        <select v-model="editingUser.role" class="adm-input mb-3">
          <option v-for="role in roles" :key="role.id" :value="{ id: role.id, name: role.name }">{{ role.name }}</option>
        </select>
        <label class="mb-3 flex items-center gap-2 text-sm font-semibold">
          <input v-model="editingUser.isActive" type="checkbox"> Active
        </label>
        <div class="flex justify-end gap-2">
          <button type="button" class="adm-btn" @click="editingUser = null">Cancel</button>
          <button type="submit" class="adm-btn adm-btn--primary" :disabled="saving">{{ saving ? 'Saving…' : 'Save' }}</button>
        </div>
      </form>
    </div>

    <!-- role modal -->
    <div v-if="editingRole" class="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4" @click.self="editingRole = null">
      <form class="adm-card w-full max-w-[520px] p-5" @submit.prevent="saveRole">
        <h2 class="mb-4 text-lg font-bold">{{ editingRole.id ? 'Edit role' : 'New role' }}</h2>
        <label class="adm-label">Name</label>
        <input v-model="editingRole.name" class="adm-input mb-3" required>
        <label class="adm-label">Description</label>
        <input v-model="editingRole.description" class="adm-input mb-3">
        <label class="adm-label">Permissions</label>
        <div class="grid max-h-[220px] grid-cols-1 gap-1 overflow-auto rounded border border-line p-3 text-sm">
          <label v-for="permission in allPermissions" :key="permission" class="flex items-center gap-2">
            <input v-model="editingRole.permissions" type="checkbox" :value="permission"> {{ permission }}
          </label>
        </div>
        <div class="mt-4 flex justify-end gap-2">
          <button type="button" class="adm-btn" @click="editingRole = null">Cancel</button>
          <button type="submit" class="adm-btn adm-btn--primary" :disabled="saving">{{ saving ? 'Saving…' : 'Save' }}</button>
        </div>
      </form>
    </div>
  </div>
</template>
