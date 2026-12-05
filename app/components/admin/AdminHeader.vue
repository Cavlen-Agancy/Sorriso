<script setup lang="ts">
import { Menu, Moon, Sun } from 'lucide-vue-next'

defineEmits<{
  (e: 'toggle-sidebar'): void
}>()

const { t } = useI18n()
const colorMode = useColorMode()
const { data } = useAdminSession()

const isDark = computed(() => colorMode.value === 'dark')

function toggleTheme() {
  colorMode.preference = isDark.value ? 'light' : 'dark'
}

const userInitials = computed(() => {
  const name = data.value?.user.name || 'Admin'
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
          <p class="text-[10px] text-muted dark:text-neutral-400">
            {{ data.user.isSuper ? t('adm.superAdmin') : (data.user.role === 'STAFF' ? t('adm.roleStaff') : t('adm.roleAdmin')) }}
          </p>
        </div>
      </div>
    </div>
  </header>
</template>
