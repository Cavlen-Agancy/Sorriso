<script setup lang="ts">
const { user, logout, can } = useAdminAuth()
const { theme, toggleTheme } = useAdminTheme()
const { locale, dir, t, setLocale, roleName } = useAdminI18n()
const route = useRoute()

// The document follows the dashboard language too, not just the wrapper.
useHead({
  htmlAttrs: {
    lang: computed(() => (locale.value === 'ar' ? 'ar' : 'en')),
    dir: computed(() => dir.value),
  },
})

interface NavItem { to: string; label: string; icon: string; perm: string }
interface NavGroup { label: string; items: NavItem[] }

// Icons are inline paths so the dashboard stays dependency-free.
const ICONS: Record<string, string> = {
  grid: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  calendar: 'M4 7h16M8 3v4M16 3v4M5 7h14a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1z',
  check: 'M5 7h14a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1zM8 3v4M16 3v4M8.5 14l2 2 4-4',
  users: 'M16 19v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1M9.5 10a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM17 4.2a3.5 3.5 0 0 1 0 6.6M21 19v-1a4 4 0 0 0-3-3.8',
  tooth: 'M12 4c2.5 0 4 1.6 4 4 0 1.6-.4 2.6-.7 4-.2 1-.3 2-.4 3.2-.1 1.3-.4 2.8-1.3 2.8-.8 0-1-1.4-1.2-2.6-.1-.9-.2-1.6-.4-1.6s-.3.7-.4 1.6c-.2 1.2-.4 2.6-1.2 2.6-.9 0-1.2-1.5-1.3-2.8-.1-1.2-.2-2.2-.4-3.2-.3-1.4-.7-2.4-.7-4 0-2.4 1.5-4 4-4z',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
  shield: 'M12 3l7 3v5.5c0 4.2-2.9 7.6-7 9.5-4.1-1.9-7-5.3-7-9.5V6l7-3zM9 12l2 2 4-4',
  megaphone: 'M4 10v4a1 1 0 0 0 1 1h2l7 4V5L7 9H5a1 1 0 0 0-1 1zM18 9a3 3 0 0 1 0 6',
  list: 'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01',
  external: 'M14 4h6v6M20 4l-8 8M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5',
  logout: 'M9 21H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h4M16 17l5-5-5-5M21 12H9',
  menu: 'M4 7h16M4 12h16M4 17h16',
}

/**
 * Each area names the permission it needs. The navigation is built from the
 * signed-in account, so an area a staff member cannot use is not in their
 * sidebar at all instead of sitting there and refusing them.
 */
const NAV: NavGroup[] = [
  {
    label: 'mainMenu',
    items: [
      { to: '/admin', label: 'navOverview', icon: 'grid', perm: 'VIEW_DASHBOARD' },
      { to: '/admin/appointments', label: 'navAppointments', icon: 'check', perm: 'VIEW_APPOINTMENTS' },
      { to: '/admin/calendar', label: 'navCalendar', icon: 'calendar', perm: 'VIEW_APPOINTMENTS' },
      { to: '/admin/patients', label: 'navPatients', icon: 'users', perm: 'MANAGE_PATIENTS' },
    ],
  },
  {
    label: 'clinicGroup',
    items: [
      { to: '/admin/services', label: 'navServices', icon: 'tooth', perm: 'MANAGE_SERVICES' },
      { to: '/admin/availability', label: 'navHours', icon: 'clock', perm: 'MANAGE_WORKING_HOURS' },
      { to: '/admin/staff', label: 'navStaff', icon: 'shield', perm: 'MANAGE_STAFF' },
    ],
  },
]

const groups = computed<NavGroup[]>(() =>
  NAV.map((group) => ({ ...group, items: group.items.filter((item) => can(item.perm)) })).filter((group) => group.items.length > 0),
)

const open = ref(false)
const currentLabel = computed(() => t((groups.value.flatMap((g) => g.items).find((i) => i.to === route.path)?.label ?? 'navOverview') as never))
const initials = computed(() =>
  (user.value?.fullName ?? 'Sorriso Owner')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join(''),
)

function icon(name: string) {
  return ICONS[name] ?? ICONS.grid
}

watch(() => route.path, () => { open.value = false })
</script>

<template>
  <div class="adm min-h-[100dvh]" :dir="dir" :data-theme="theme">
    <div class="adm-shell">
      <aside class="adm-sidebar" :class="{ 'is-open': open }">
        <div class="adm-brand">
          <img src="/brand/logo.png" alt="Sorriso Clinics" width="354" height="96" decoding="async">
          <span class="adm-brand-tag">{{ t('admin') }}</span>
        </div>

        <nav class="adm-nav">
          <template v-for="group in groups" :key="group.label">
            <p class="adm-nav-label">{{ t(group.label as never) }}</p>
            <NuxtLink
              v-for="item in group.items"
              :key="item.to"
              :to="item.to"
              class="adm-nav-item"
              :class="{ 'is-active': route.path === item.to }"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path :d="icon(item.icon)" />
              </svg>
              <span>{{ t(item.label as never) }}</span>
            </NuxtLink>
          </template>
        </nav>

        <div class="adm-sidebar-foot">
          <div class="adm-user-card">
            <strong>{{ user?.fullName ?? 'Sorriso Owner' }}</strong>
            <p>{{ roleName(user?.roleName) }}</p>
            <button class="adm-btn adm-btn--sm adm-btn--ghost mt-3 w-full justify-start" type="button" @click="logout">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path :d="icon('logout')" />
              </svg>
              {{ t('signOut') }}
            </button>
          </div>
        </div>
      </aside>

      <div class="adm-main-col">
        <header class="adm-topbar">
          <button class="adm-icon-btn lg:hidden" type="button" :aria-label="t('menu')" @click="open = !open">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true">
              <path :d="icon('menu')" />
            </svg>
          </button>
          <div class="adm-crumbs">
            <span>{{ t('brand') }}</span>
            <span>/</span>
            <strong>{{ currentLabel }}</strong>
          </div>
          <div class="adm-topbar-actions">
            <button
              class="adm-icon-btn"
              type="button"
              :aria-label="theme === 'dark' ? (locale === 'ar' ? 'الوضع النهاري' : 'Light mode') : (locale === 'ar' ? 'الوضع الليلي' : 'Dark mode')"
              :title="theme === 'dark' ? (locale === 'ar' ? 'الوضع النهاري' : 'Light mode') : (locale === 'ar' ? 'الوضع الليلي' : 'Dark mode')"
              @click="toggleTheme"
            >
              <svg v-if="theme === 'dark'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
              </svg>
              <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
                <path d="M21 12.8A8.5 8.5 0 1 1 11.2 3a6.5 6.5 0 0 0 9.8 9.8z" />
              </svg>
            </button>
            <div class="adm-lang" role="group" :aria-label="locale === 'ar' ? 'اللغة' : 'Language'">
              <button type="button" :class="{ 'is-on': locale === 'ar' }" @click="setLocale('ar')">AR</button>
              <button type="button" :class="{ 'is-on': locale === 'en' }" @click="setLocale('en')">EN</button>
            </div>
            <AdminNotificationBell />
            <NuxtLink to="/" target="_blank" class="adm-btn adm-btn--sm adm-hide-sm">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path :d="icon('external')" />
              </svg>
              {{ t('viewSite') }}
            </NuxtLink>
            <span class="adm-avatar" :title="user?.email ?? ''">{{ initials }}</span>
          </div>
        </header>

        <main class="adm-main">
          <slot />
        </main>
      </div>
    </div>
  </div>
</template>
