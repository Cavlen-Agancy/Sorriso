<script setup lang="ts">
import { ArrowLeft, ArrowRight, Lock, Mail, Moon, Sun } from 'lucide-vue-next'

const { t } = useI18n()
const localePath = useLocalePath()
const colorMode = useColorMode()

const email = ref('')
const password = ref('')
const pending = ref(false)
const errorMessage = ref('')
// The form must never submit natively before Vue hydrates: a native submit
// would put the password in the URL (and in proxy logs / browser history).
const hydrated = ref(false)
onMounted(() => {
  hydrated.value = true
})

const isDark = computed(() => colorMode.value === 'dark')

function toggleTheme() {
  colorMode.preference = isDark.value ? 'light' : 'dark'
}

async function login() {
  if (pending.value) return
  pending.value = true
  errorMessage.value = ''
  try {
    const res = await $fetch<{ user: { role: string, isSuper: boolean, permissions: string[] } }>('/api/admin/auth/login', {
      method: 'POST',
      body: { email: email.value, password: password.value },
    })
    await clearNuxtData('admin-session')
    await refreshNuxtData('admin-session')
    const isStaffOnly = !res.user.isSuper && res.user.role === 'STAFF' && !res.user.permissions.includes('bookings.view_all')
    if (isStaffOnly) {
      await navigateTo({ path: localePath('/admin/appointments'), query: { tab: 'my-bookings' } })
    }
    else {
      await navigateTo(localePath('/admin'))
    }
  }
  catch (e) {
    const status = (e as { response?: { status?: number } })?.response?.status
    if (status === 401) {
      errorMessage.value = 'Invalid email or password.'
    }
    else if (status === 429) {
      errorMessage.value = 'Too many attempts. Please wait a minute and try again.'
    }
    else {
      errorMessage.value = 'Something went wrong. Please try again.'
    }
  }
  finally {
    pending.value = false
  }
}

useHead(() => ({ title: `Admin Login | ${t('brand.name')}` }))
</script>

<template>
  <div class="flex min-h-screen flex-col justify-between bg-sand/30 px-4 py-8 dark:bg-bg selection:bg-accent selection:text-on-accent">
    <!-- Top Bar: Back to Store & Toggles -->
    <div class="mx-auto flex w-full max-w-md items-center justify-between">
      <NuxtLink
        :to="localePath('/')"
        class="inline-flex items-center gap-1.5 text-xs font-semibold text-muted transition-colors hover:text-primary dark:hover:text-white"
      >
        <ArrowLeft class="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
        <span>{{ t('ui.backToSite') }}</span>
      </NuxtLink>

      <button
        type="button"
        class="flex h-11 w-11 items-center justify-center rounded-md border border-line text-ink transition-colors hover:bg-sand/60 dark:border-white/10 dark:text-white dark:hover:bg-white/10"
        :aria-label="t('common.toggleTheme')"
        :aria-pressed="isDark"
        @click="toggleTheme"
      >
        <ClientOnly>
          <Moon v-if="!isDark" class="h-3.5 w-3.5" aria-hidden="true" />
          <Sun v-else class="h-3.5 w-3.5 text-white" aria-hidden="true" />
          <template #fallback>
            <Moon class="h-3.5 w-3.5" aria-hidden="true" />
          </template>
        </ClientOnly>
      </button>
    </div>

    <!-- Login Card -->
    <div class="mx-auto w-full max-w-md my-auto">
      <div class="mb-6 flex flex-col items-center gap-2 text-center">
        <img src="/brand/logo-black-transparent-small.png" alt="Sorriso" width="140" height="46" class="h-11 w-auto object-contain dark:hidden" />
        <img src="/brand/logo-white-transparent-small.png" alt="Sorriso" width="140" height="46" class="h-11 w-auto object-contain hidden dark:block" />
        <h1 class="text-xs font-semibold text-muted uppercase tracking-wider">
          {{ t('ui.administration') }}
        </h1>
      </div>

      <form
        class="rounded-md sm:rounded-lg border border-line bg-paper p-6 sm:p-8 shadow-sm dark:bg-surface"
        method="post"
        @submit.prevent="login"
      >
        <!-- Error Alert -->
        <div
          v-if="errorMessage"
          role="alert"
          class="mb-4 rounded-md border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-300"
        >
          {{ errorMessage }}
        </div>

        <div class="space-y-4">
          <!-- Email Field -->
          <label class="block">
            <span class="mb-1.5 block text-xs font-semibold text-ink dark:text-white">
              {{ t('ui.emailAddress') }}
            </span>
            <div class="relative">
              <Mail class="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
              <input
                v-model="email"
                type="email"
                name="email"
                required
                autocomplete="username"
                spellcheck="false"
                placeholder="you@clinic.com…"
                class="h-11 w-full rounded-md border border-line bg-surface ps-9 pe-3 text-xs text-ink transition-colors placeholder:text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
          </label>

          <!-- Password Field -->
          <label class="block">
            <span class="mb-1.5 block text-xs font-semibold text-ink dark:text-white">
              {{ t('ui.password') }}
            </span>
            <div class="relative">
              <Lock class="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
              <input
                v-model="password"
                type="password"
                name="password"
                required
                autocomplete="current-password"
                spellcheck="false"
                placeholder="••••••••"
                class="h-11 w-full rounded-md border border-line bg-surface ps-9 pe-3 text-xs text-ink transition-colors placeholder:text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
          </label>
        </div>

        <!-- Submit Button -->
        <button
          type="submit"
          :disabled="pending || !hydrated"
          :aria-busy="pending"
          class="mt-6 flex h-11 w-full items-center justify-center gap-2 rounded-full bg-primary text-xs font-bold tracking-wide uppercase text-white transition-colors hover:bg-blue-700 active:scale-[0.99] shadow-sm disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
        >
          <span v-if="pending" class="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current opacity-50 border-t-transparent motion-reduce:animate-none" aria-hidden="true" />
          <span>{{ pending ? t('adm.authenticating') : t('adm.signIn') }}</span>
        </button>
      </form>
    </div>

    <!-- Footer Copyright -->
    <div class="text-center text-[11px] text-muted">
      &copy; {{ new Date().getFullYear() }} {{ t('brand.name') }}. {{ t('footer.rightsReserved') }}
    </div>
  </div>
</template>
