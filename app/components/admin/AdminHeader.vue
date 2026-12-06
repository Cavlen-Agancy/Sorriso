<script setup lang="ts">
import { Languages, Menu, Moon, Sun } from 'lucide-vue-next'

defineEmits<{
  (e: 'toggle-sidebar'): void
}>()

const { t, locale, setLocale } = useI18n()
const colorMode = useColorMode()
const { data } = useAdminSession()

const isDark = computed(() => colorMode.value === 'dark')

function toggleTheme() {
  colorMode.preference = isDark.value ? 'light' : 'dark'
}

// Admin language switch: Arabic is the default for everyone; the choice is
// remembered in a cookie and re-applied by app/plugins/locale-cookie.ts.
const localeCookie = useCookie<string | null>('sorriso-locale', {
  maxAge: 60 * 60 * 24 * 365,
  sameSite: 'lax',
  path: '/',
})

async function toggleLocale() {
  const next = locale.value === 'ar' ? 'en' : 'ar'
  localeCookie.value = next
  await setLocale(next)
}

const userInitials = computed(() => {
  const name = data.value?.user.name || 'Admin'

  const roleLabel = computed(() => {
    const u = data.value?.user
    if (!u) return ''
    return u.isSuper ? t('adm.superAdmin') : (u.role === 'STAFF' ? t('adm.roleStaff') : t('adm.roleAdmin'))
  })
  // Do not print the role twice when the account name already says it
  // ("Super Admin" as a name plus the admin role label is the same thing twice).
  const showRole = computed(() => {
    const u = data.value?.user
    const role = roleLabel.value.trim().toLowerCase()
    if (!u || !role) return false
    const name = (u.name || '').trim().toLowerCase()
    if (name === role) return false
    if (/admin/.test(name) && (u.isSuper || u.role === 'ADMIN')) return false
    return true
  })
  return name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
})
</script>

<template>
  <header
    class="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b bg-paper/95 px-4 backdrop-blur transition-colors lg:px-8 dark:bg-bg/95 border-line dark:border-white/10"
  >
    <div class="flex items-center gap-3">
      <!-- Mobile menu trigger -->
      <button
        type="button"
        class="flex h-11 w-10 items-center justify-center rounded-md border border-line text-ink transition-colors hover:bg-sand/60 lg:hidden dark:border-white/10 dark:text-neutral-200 dark:hover:bg-white/10"
        aria-label="Open sidebar"
        @click="$emit('toggle-sidebar')"
      >
        <Menu class="h-5 w-5" aria-hidden="true" />
      </button>
    </div>

    <div class="flex items-center gap-2">
      <!-- Notification center -->
      <AdminNotificationBell />

      <!-- Latest activity -->
      <AdminActivityBell />

      <!-- Language toggle (AR / EN) -->
      <button
        type="button"
        :aria-label="t('common.switchLanguage')"
        :title="t('common.switchLanguage')"
        class="flex h-11 min-w-10 items-center justify-center gap-1 rounded-md border border-line px-2 text-[11px] font-bold text-ink transition-colors hover:bg-sand/60 dark:border-white/10 dark:text-white dark:hover:bg-white/10"
        @click="toggleLocale"
      >
        <Languages class="h-4 w-4" aria-hidden="true" />
        <span>{{ locale === 'ar' ? 'EN' : 'AR' }}</span>
      </button>

      <!-- Theme toggle -->
      <button
        type="button"
        :aria-label="t('common.toggleTheme')"
        :title="t('common.toggleTheme')"
        class="flex h-11 w-10 items-center justify-center rounded-md border border-line text-ink transition-colors hover:bg-sand/60 dark:border-white/10 dark:text-white dark:hover:bg-white/10"
        @click="toggleTheme"
      >
        <ClientOnly>
          <Moon v-if="!isDark" class="h-4 w-4" aria-hidden="true" />
          <Sun v-else class="h-4 w-4 text-white" aria-hidden="true" />
          <template #fallback>
            <Moon class="h-4 w-4" aria-hidden="true" />
          </template>
        </ClientOnly>
      </button>

      <div class="h-4 w-[1px] bg-line dark:bg-white/10 mx-1 hidden sm:block" />

      <!-- User avatar badge -->
      <div v-if="data?.user" class="hidden sm:flex items-center gap-2.5">
        <div class="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-xs font-bold text-white shadow-xs">
          {{ userInitials }}
        </div>
        <div class="text-xs leading-tight">
          <p class="font-semibold text-ink dark:text-white">{{ data.user.name }}</p>
          <p v-if="showRole" class="text-[10px] text-muted dark:text-neutral-400">
            {{ roleLabel }}
          </p>
        </div>
      </div>
    </div>
  </header>
</template>
