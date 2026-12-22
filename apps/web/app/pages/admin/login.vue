<script setup lang="ts">
definePageMeta({ layout: false })
const { login } = useAdminAuth()
const { t, locale } = useI18n()
const router = useRouter()

const email = ref('')
const password = ref('')
const error = ref('')
const submitting = ref(false)

async function submit() {
  error.value = ''
  submitting.value = true
  try {
    await login(email.value.trim(), password.value)
    await router.push('/admin')
  } catch (err) {
    const apiError = err as { status?: number; message?: string }
    error.value = apiError.status === 429 ? 'Too many attempts. Try again later.' : 'Email or password is incorrect'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="flex min-h-[100dvh] items-center justify-center bg-paper px-4" :dir="locale === 'ar' ? 'rtl' : 'ltr'">
    <div class="w-full max-w-[380px]">
      <img src="/brand/logo.png" alt="Sorriso" class="mx-auto mb-6 h-12 w-auto">
      <form class="adm-card p-6" @submit.prevent="submit">
        <h1 class="mb-1 text-xl font-bold">Staff sign in</h1>
        <p class="mb-5 text-sm text-ink-muted">Manage appointments for Sorriso Dental Clinics.</p>

        <label class="adm-label" for="email">Email</label>
        <input id="email" v-model="email" class="adm-input mb-4" type="email" autocomplete="username" required>

        <label class="adm-label" for="password">Password</label>
        <input id="password" v-model="password" class="adm-input mb-4" type="password" autocomplete="current-password" required>

        <p v-if="error" class="mb-3 text-sm font-semibold text-[#b3261e]">{{ error }}</p>

        <button class="adm-btn adm-btn--primary w-full" type="submit" :disabled="submitting">
          {{ submitting ? 'Signing in…' : 'Sign in' }}
        </button>
      </form>
      <p class="mt-4 text-center text-xs text-ink-muted">
        <NuxtLink to="/" class="font-semibold text-blue-700 hover:underline">Back to the website</NuxtLink>
      </p>
    </div>
  </div>
</template>
