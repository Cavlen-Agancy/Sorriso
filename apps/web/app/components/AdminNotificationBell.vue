<script setup lang="ts">
const api = useApi()
const { t } = useAdminI18n()
const count = ref(0)
const open = ref(false)
const items = ref<Array<{ id: string; title: string; body: string; createdAt: string; isRead: boolean; entityId: string | null }>>([])
let timer: ReturnType<typeof setInterval> | null = null

/** The badge is not needed for the first paint, so it waits for the browser to be idle. */
function scheduleCount() {
  const run = () => void refreshCount()
  if (typeof requestIdleCallback === 'function') requestIdleCallback(run, { timeout: 2500 })
  else setTimeout(run, 1200)
}

async function refreshCount() {
  try {
    const result = await api.get<{ count: number }>('/admin/notifications/unread-count')
    count.value = result.count
  } catch {
    // Silent: the bell must never break the dashboard.
  }
}

async function loadList() {
  try {
    const result = await api.get<{ items: typeof items.value }>('/admin/notifications', { pageSize: 12 })
    items.value = result.items
  } catch {
    items.value = []
  }
}

async function toggle() {
  open.value = !open.value
  if (open.value) await loadList()
}

async function markAll() {
  await api.post('/admin/notifications/read-all')
  await refreshCount()
  await loadList()
}

async function openItem(item: (typeof items.value)[number]) {
  if (!item.isRead) {
    await api.post(`/admin/notifications/${item.id}/read`)
    await refreshCount()
  }
  open.value = false
  if (item.entityId) await navigateTo(`/admin/appointments?focus=${item.entityId}`)
}

onMounted(() => {
  scheduleCount()
  timer = setInterval(refreshCount, 20_000)
})
onBeforeUnmount(() => {
  if (timer) clearInterval(timer)
})
</script>

<template>
  <div class="relative">
    <button class="adm-icon-btn" type="button" :aria-label="t('notifications')" @click="toggle">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M18 8a6 6 0 1 0-12 0c0 6-2 7-2 7h16s-2-1-2-7M13.7 20a2 2 0 0 1-3.4 0" />
      </svg>
      <span v-if="count > 0" class="adm-dot-alert" />
    </button>

    <div v-if="open" class="adm-card absolute end-0 top-12 z-50 w-[340px] overflow-hidden shadow-xl">
      <div class="adm-card-head !py-3">
        <span class="adm-card-title !text-[15px]">{{ t('notifications') }}</span>
        <button class="adm-btn adm-btn--sm adm-btn--ghost" type="button" @click="markAll">{{ t('markAllRead') }}</button>
      </div>
      <ul class="max-h-[360px] overflow-auto">
        <li v-if="items.length === 0" class="adm-empty !py-8">{{ t('noNotifications') }}</li>
        <li
          v-for="item in items"
          :key="item.id"
          class="cursor-pointer border-b adm-line-soft px-4 py-3 text-sm last:border-0 hover:adm-tint"
          :class="{ 'font-medium': !item.isRead }"
          @click="openItem(item)"
        >
          <p class="adm-muted !adm-ink-text">{{ item.title }}</p>
          <p class="text-[13px] adm-muted">{{ item.body }}</p>
          <p class="mt-1 text-[11.5px] adm-muted">{{ new Date(item.createdAt).toLocaleString() }}</p>
        </li>
      </ul>
    </div>
  </div>
</template>
