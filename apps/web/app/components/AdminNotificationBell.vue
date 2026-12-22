<script setup lang="ts">
const api = useApi()
const count = ref(0)
const open = ref(false)
const items = ref<Array<{ id: string; title: string; body: string; createdAt: string; isRead: boolean; entityId: string | null }>>([])
let timer: ReturnType<typeof setInterval> | null = null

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
  void refreshCount()
  timer = setInterval(refreshCount, 20_000)
})
onBeforeUnmount(() => {
  if (timer) clearInterval(timer)
})
</script>

<template>
  <div class="relative">
    <button class="relative rounded border border-line px-2.5 py-1.5 text-sm font-semibold hover:bg-sand" @click="toggle">
      Notifications
      <span
        v-if="count > 0"
        class="absolute -end-1.5 -top-1.5 min-w-[18px] rounded-full bg-yellow px-1 text-[11px] font-bold leading-[18px] text-ink"
      >{{ count }}</span>
    </button>

    <div v-if="open" class="absolute start-0 top-11 z-50 w-[340px] rounded border border-line bg-white shadow-xl">
      <div class="flex items-center justify-between border-b border-line px-3 py-2">
        <span class="text-sm font-bold">Notifications</span>
        <button class="text-xs font-semibold text-blue-700 hover:underline" @click="markAll">Mark all read</button>
      </div>
      <ul class="max-h-[360px] overflow-auto">
        <li v-if="items.length === 0" class="px-3 py-6 text-center text-sm text-ink-muted">Nothing yet</li>
        <li
          v-for="item in items"
          :key="item.id"
          class="cursor-pointer border-b border-line px-3 py-2.5 text-sm last:border-0 hover:bg-sand"
          :class="{ 'font-semibold': !item.isRead }"
          @click="openItem(item)"
        >
          <p class="text-ink">{{ item.title }}</p>
          <p class="text-xs text-ink-muted">{{ item.body }}</p>
          <p class="mt-1 text-[11px] text-ink-muted">{{ new Date(item.createdAt).toLocaleString() }}</p>
        </li>
      </ul>
    </div>
  </div>
</template>
