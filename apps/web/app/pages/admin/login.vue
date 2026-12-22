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
  <div class="adm flex min-h-[100dvh] items-center justify-center bg-[#F3F6F7] px-4" :dir="locale === 'ar' ? 'rtl' : 'ltr'">
    <div class="w-full max-w-[400px]">
      <div class="mb-6 flex items-center justify-center gap-2">
        <img src="/brand/logo.png" alt="Sorriso" class="h-12 w-auto">
        <span class="adm-brand-tag">Admin</span>
      </div>
      <form class="adm-card p-7" @submit.prevent="submit">
        <h1 class="adm-page-title">Staff sign in</h1>
        <p class="adm-page-sub mb-6">Manage appointments for Sorriso Dental Clinics.</p>

        <label class="adm-label" for="email">Email</label>
        <input id="email" v-model="email" class="adm-input mb-4" type="email" autocomplete="username" required>

        <label class="adm-label" for="password">Password</label>
        <input id="password" v-model="password" class="adm-input mb-4" type="password" autocomplete="current-password" required>

        <p v-if="error" class="adm-alert adm-alert--error mb-4">{{ error }}</p>

        <button class="adm-btn adm-btn--primary w-full" type="submit" :disabled="submitting">
          {{ submitting ? 'Signing in…' : 'Sign in' }}
        </button>
      </form>
      <p class="mt-4 text-center text-xs adm-muted">
        <NuxtLink to="/" class="font-semibold text-[#0A4A5C] hover:underline">Back to the website</NuxtLink>
      </p>
    </div>
  </div>
</template>
