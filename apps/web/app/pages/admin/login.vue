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
const submitting = ref(false)

async function submit() {
  error.value = ''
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

        <label class="adm-label" for="email">{{ t('email') }}</label>
        <input id="email" v-model="email" class="adm-input mb-4" type="email" autocomplete="username" required>

        <label class="adm-label" for="password">{{ t('password') }}</label>
        <input id="password" v-model="password" class="adm-input mb-4" type="password" autocomplete="current-password" required>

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
