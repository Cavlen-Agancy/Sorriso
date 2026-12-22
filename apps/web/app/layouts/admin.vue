<script setup lang="ts">
const { user, logout, ensureSession } = useAdminAuth()
const { locale } = useI18n()
const route = useRoute()

await ensureSession()

const nav = computed(() => [
  { to: '/admin', label: 'Overview' },
  { to: '/admin/appointments', label: 'Appointments' },
  { to: '/admin/calendar', label: 'Calendar' },
  { to: '/admin/patients', label: 'Patients' },
  { to: '/admin/services', label: 'Services' },
  { to: '/admin/availability', label: 'Working hours' },
  { to: '/admin/staff', label: 'Staff & roles' },
  { to: '/admin/marketing', label: 'Marketing' },
  { to: '/admin/audit-logs', label: 'Audit log' },
])

const open = ref(false)
</script>

<template>
  <div class="min-h-[100dvh] bg-paper text-ink" :dir="locale === 'ar' ? 'rtl' : 'ltr'">
    <div class="flex min-h-[100dvh]">
      <aside
        class="fixed inset-y-0 z-40 w-[248px] shrink-0 border-line bg-white transition-transform lg:static"
        :class="[open ? 'translate-x-0' : 'ltr:-translate-x-full rtl:translate-x-full lg:!translate-x-0', locale === 'ar' ? 'border-l' : 'border-r']"
      >
        <div class="flex h-16 items-center gap-2 border-b border-line px-5">
          <img src="/brand/logo.png" alt="Sorriso" class="h-7 w-auto">
          <span class="rounded bg-sand px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-ink-muted">Admin</span>
        </div>
        <nav class="p-3">
          <NuxtLink
            v-for="item in nav"
            :key="item.to"
            :to="item.to"
            class="mb-1 flex items-center gap-2.5 rounded px-3 py-2.5 text-sm font-semibold text-ink-muted hover:bg-sand hover:text-ink"
            :class="{ 'bg-sand text-ink': route.path === item.to }"
            @click="open = false"
          >
            {{ item.label }}
          </NuxtLink>
        </nav>
        <div class="absolute bottom-0 w-full border-t border-line p-4 text-xs text-ink-muted">
          <p class="mb-2 truncate font-semibold text-ink">{{ user?.fullName }}</p>
          <button class="rounded border border-line px-2 py-1 font-semibold hover:bg-sand" @click="logout">Sign out</button>
        </div>
      </aside>

      <div class="min-w-0 flex-1">
        <header class="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-line bg-paper/95 px-4 backdrop-blur lg:px-8">
          <button class="rounded border border-line px-2 py-1 text-sm lg:hidden" @click="open = !open">Menu</button>
          <AdminNotificationBell />
          <NuxtLink to="/" class="ms-auto text-sm font-semibold text-blue-700 hover:underline" target="_blank">View site</NuxtLink>
        </header>
        <main class="p-4 lg:p-8">
          <slot />
        </main>
      </div>
    </div>
  </div>
</template>
