<script setup lang="ts">
definePageMeta({ layout: false })
const { login } = useAdminAuth()
const { locale: adminLocale, dir, t, setLocale } = useAdminI18n()

useHead({
  htmlAttrs: {
    lang: computed(() => (adminLocale.value === 'ar' ? 'ar' : 'en')),
    dir: computed(() => dir.value),
  },
})
const router = useRouter()

const email = ref('')
const password = ref('')
const error = ref('')
const emailError = ref('')
const passwordError = ref('')
const submitting = ref(false)
const showPassword = ref(false)

function validate(): boolean {
  const mail = email.value.trim()
  emailError.value = !mail ? t('errEmailRequired') : /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mail) ? '' : t('errEmailInvalid')
  passwordError.value = password.value ? '' : t('errPasswordRequired')
  return !emailError.value && !passwordError.value
}

async function submit() {
  error.value = ''
  if (!validate()) return
  submitting.value = true
  try {
    await login(email.value.trim(), password.value)
    await router.push('/admin')
  } catch (err) {
    const apiError = err as { status?: number; message?: string }
    error.value = apiError.status === 429 ? t('tooMany') : t('badCredentials')
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="adm flex min-h-[100dvh] items-center justify-center adm-canvas-bg px-4" :dir="dir">
    <div class="w-full max-w-[400px]">
      <div class="mb-6 flex items-center justify-center gap-2">
        <img src="/brand/logo.png" :alt="t('brand')" class="h-12 w-auto">
        <span class="adm-brand-tag">{{ t('admin') }}</span>
      </div>
      <form class="adm-card p-7" @submit.prevent="submit">
        <div class="mb-2 flex items-center justify-between gap-3">
          <h1 class="adm-page-title">{{ t('loginTitle') }}</h1>
          <div class="adm-lang" role="group">
            <button type="button" :class="{ 'is-on': adminLocale === 'ar' }" @click="setLocale('ar')">AR</button>
            <button type="button" :class="{ 'is-on': adminLocale === 'en' }" @click="setLocale('en')">EN</button>
          </div>
        </div>
        <p class="adm-page-sub mb-6">{{ t('loginSub') }}</p>

        <p class="adm-required-note">{{ t('requiredNote') }}</p>

        <label class="adm-label" for="email">{{ t('email') }} *</label>
        <input
          id="email"
          v-model="email"
          class="adm-input"
          :class="{ 'is-invalid': emailError }"
          type="email"
          autocomplete="username"
          :aria-invalid="emailError ? 'true' : undefined"
          :aria-describedby="emailError ? 'err-email' : undefined"
          required
          @input="emailError = ''"
        >
        <p v-if="emailError" id="err-email" class="adm-field-error mb-4" role="alert">{{ emailError }}</p>
        <div v-else class="mb-4"></div>

        <label class="adm-label" for="password">{{ t('password') }} *</label>
        <div class="pw-wrap mb-4">
          <input
            id="password"
            v-model="password"
            class="adm-input"
            :type="showPassword ? 'text' : 'password'"
            autocomplete="current-password"
            :class="{ 'is-invalid': passwordError }"
            :aria-invalid="passwordError ? 'true' : undefined"
            :aria-describedby="passwordError ? 'err-password' : undefined"
            required
            @input="passwordError = ''"
          >
          <button
            class="pw-toggle"
            type="button"
            :aria-label="showPassword ? t('hidePassword') : t('showPassword')"
            :title="showPassword ? t('hidePassword') : t('showPassword')"
            :aria-pressed="showPassword"
            @click="showPassword = !showPassword"
          >
            <svg v-if="showPassword" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" width="18" height="18">
              <path d="M3 3l18 18M10.6 10.7a2 2 0 0 0 2.8 2.8M9.4 5.4A9.6 9.6 0 0 1 12 5c5 0 9 4.6 9 7 0 .9-.6 2.1-1.7 3.2M6.2 6.6C4.2 8 3 9.9 3 12c0 2.4 4 7 9 7 1.3 0 2.5-.3 3.6-.8" />
            </svg>
            <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" width="18" height="18">
              <path d="M3 12s3.5-7 9-7 9 7 9 7-3.5 7-9 7-9-7-9-7Z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          </button>
        </div>

        <p v-if="passwordError" id="err-password" class="adm-field-error mb-4" role="alert">{{ passwordError }}</p>

        <p v-if="error" class="adm-alert adm-alert--error mb-4">{{ error }}</p>

        <button class="adm-btn adm-btn--primary w-full" type="submit" :disabled="submitting">
          {{ submitting ? t('signingIn') : t('signIn') }}
        </button>
      </form>
      <p class="mt-4 text-center text-xs adm-muted">
        <NuxtLink to="/" class="font-semibold adm-accent-text hover:underline">{{ t('backToSite') }}</NuxtLink>
      </p>
    </div>
  </div>
</template>
