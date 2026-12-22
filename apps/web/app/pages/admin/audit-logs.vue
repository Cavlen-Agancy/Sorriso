<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin-auth' })

interface AuditRow {
  id: string
  action: string
  entityType: string
  entityId: string | null
  previous: Record<string, unknown> | null
  next: Record<string, unknown> | null
  ip: string | null
  createdAt: string
  user: { id: string; fullName: string; email: string } | null
}

const api = useApi()
const { t, locale: adminLocale, formatDate } = useAdminI18n()
const items = ref<AuditRow[]>([])
const total = ref(0)
const page = ref(1)
const pageSize = 25
const loading = ref(false)
const error = ref('')
const filters = reactive({ action: '', entityType: '' })
const expanded = ref<string | null>(null)

async function load() {
  loading.value = true
  error.value = ''
  try {
    const result = await api.get<{ items: AuditRow[]; total: number }>('/admin/audit-logs', {
      page: page.value,
      pageSize,
      action: filters.action || undefined,
      entityType: filters.entityType || undefined,
    })
    items.value = result.items
    total.value = result.total
  } catch (err) {
    error.value = (err as Error).message
  } finally {
    loading.value = false
  }
}

onMounted(load)
</script>

<template>
  <div>
    <header class="adm-page-head">
      <h1 class="adm-page-title">{{ t('auTitle') }}</h1>
      <p class="adm-page-sub">{{ total }} entries · passwords, tokens and patient medical data are never logged</p>
    </header>

    <form class="adm-card mb-4 flex flex-wrap gap-2 p-4" @submit.prevent="page = 1; load()">
      <input v-model="filters.action" class="adm-input !w-56" :placeholder="t('auActionHint')">
      <input v-model="filters.entityType" class="adm-input !w-48" :placeholder="t('auEntityHint')">
      <button class="adm-btn adm-btn--primary" type="submit">{{ t('auFilter') }}</button>
      <button class="adm-btn" type="button" @click="filters.action = ''; filters.entityType = ''; page = 1; load()">{{ t('apClear') }}</button>
    </form>

    <p v-if="error" class="adm-alert adm-alert--error mb-3">{{ error }}</p>

    <div class="adm-card overflow-x-auto">
      <p v-if="loading" class="p-6 text-sm adm-muted">Loading…</p>
      <p v-else-if="items.length === 0" class="p-8 text-center text-sm adm-muted">{{ t('auEmpty') }}</p>
      <table v-else class="adm-table">
        <thead><tr><th>{{ t('auWhen') }}</th><th>{{ t('auWho') }}</th><th>{{ t('auAction') }}</th><th>{{ t('auEntity') }}</th><th /></tr></thead>
        <tbody>
          <template v-for="row in items" :key="row.id">
            <tr>
              <td class="whitespace-nowrap text-xs">{{ new Date(row.createdAt).toLocaleString() }}</td>
              <td class="text-sm">{{ row.user ? row.user.fullName : 'Public / system' }}</td>
              <td class="font-mono text-xs">{{ row.action }}</td>
              <td class="text-xs adm-muted">{{ row.entityType }}</td>
              <td class="text-end">
                <button
                  v-if="row.previous || row.next"
                  class="adm-btn !px-2 !py-0.5 text-xs"
                  @click="expanded = expanded === row.id ? null : row.id"
                >{{ expanded === row.id ? 'Hide' : 'Details' }}</button>
              </td>
            </tr>
            <tr v-if="expanded === row.id">
              <td colspan="5" class="bg-[#F5F8F9]">
                <pre class="overflow-x-auto p-2 text-[11px]">{{ JSON.stringify({ previous: row.previous, next: row.next }, null, 2) }}</pre>
              </td>
            </tr>
          </template>
        </tbody>
      </table>
    </div>

    <div class="mt-4 flex items-center justify-between text-sm">
      <span class="adm-muted">Page {{ page }} of {{ Math.max(1, Math.ceil(total / pageSize)) }}</span>
      <div class="flex gap-2">
        <button class="adm-btn" :disabled="page === 1" @click="page -= 1; load()">{{ t('apPrev') }}</button>
        <button class="adm-btn" :disabled="page * pageSize >= total" @click="page += 1; load()">{{ t('apNext') }}</button>
      </div>
    </div>
  </div>
</template>
