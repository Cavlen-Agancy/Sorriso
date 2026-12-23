<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin-auth', perm: 'MANAGE_MARKETING' })

interface Integration {
  provider: 'META_PIXEL' | 'GA4' | 'GOOGLE_ADS' | 'TIKTOK_PIXEL'
  trackingId: string | null
  isEnabled: boolean
  updatedAt: string | null
}

const api = useApi()
const { can } = useAdminAuth()
const { t, formatDate } = useAdminI18n()

const integrations = ref<Integration[]>([])
const loading = ref(true)
const error = ref('')
const notice = ref('')
const saving = ref<Record<string, boolean>>({})

const LABELS: Record<string, string> = {
  META_PIXEL: 'Meta Pixel',
  GA4: 'Google Analytics 4',
  GOOGLE_ADS: 'Google Ads',
  TIKTOK_PIXEL: 'TikTok Pixel',
}

const PLACEHOLDERS: Record<string, string> = {
  META_PIXEL: 'G-XXXXXXXXXX',
  GA4: 'G-XXXXXXXXXX',
  GOOGLE_ADS: 'AW-XXXXXXXXX',
  TIKTOK_PIXEL: 'CXXXXXXXXXXXXXXX',
}

async function load() {
  loading.value = true
  error.value = ''
  try {
    const result = await api.get<{ integrations: Integration[] }>('/admin/marketing/integrations')
    integrations.value = result.integrations
  } catch (err) {
    error.value = errorText(err)
  } finally {
    loading.value = false
  }
}

async function save(integration: Integration) {
  saving.value = { ...saving.value, [integration.provider]: true }
  error.value = ''
  notice.value = ''
  try {
    await api.put('/admin/marketing/integrations', {
      provider: integration.provider,
      trackingId: integration.trackingId,
      isEnabled: integration.isEnabled,
    })
    notice.value = `${LABELS[integration.provider]} — ${t('mkSaved')}`
    await load()
  } catch (err) {
    error.value = errorText(err)
  } finally {
    saving.value = { ...saving.value, [integration.provider]: false }
  }
}

async function test(integration: Integration) {
  notice.value = ''
  try {
    const result = await api.post<{ valid: boolean; message: string }>(`/admin/marketing/integrations/${integration.provider}/test`)
    notice.value = `${LABELS[integration.provider]}: ${result.message}`
  } catch (err) {
    error.value = errorText(err)
  }
}

onMounted(load)
</script>

<template>
  <div>
    <header class="adm-page-head">
      <h1 class="adm-page-title">{{ t('navMarketing') }}</h1>
      <p class="adm-page-sub">{{ t('mkIntro') }}</p>
    </header>

    <p v-if="error" class="adm-alert adm-alert--error mb-3">{{ error }}</p>
    <p v-if="notice" class="adm-alert adm-alert--ok mb-3">{{ notice }}</p>
    <p v-if="loading" class="adm-page-sub">{{ t('loading') }}</p>

    <div class="grid gap-4 md:grid-cols-2">
      <section v-for="integration in integrations" :key="integration.provider" class="adm-card p-4">
        <div class="mb-3 flex items-center justify-between">
          <h2 class="font-bold">{{ LABELS[integration.provider] }}</h2>
          <span class="adm-badge" :class="integration.isEnabled ? 'adm-badge--confirmed' : 'bg-[#F5F8F9] adm-muted'">
            {{ integration.isEnabled ? t('mkEnabled') : t('mkDisabled') }}
          </span>
        </div>

        <label class="adm-label">{{ t('mkTrackingId') }}</label>
        <input v-model="integration.trackingId" class="adm-input mb-3" :placeholder="PLACEHOLDERS[integration.provider]" dir="ltr" :disabled="!can('MANAGE_MARKETING')">

        <label class="mb-3 flex items-center gap-2 text-sm font-semibold">
          <input v-model="integration.isEnabled" type="checkbox" :disabled="!can('MANAGE_MARKETING')"> {{ t('mkEnabledLabel') }}
        </label>

        <div class="flex gap-2">
          <button v-if="can('MANAGE_MARKETING')" class="adm-btn adm-btn--primary" :disabled="saving[integration.provider]" @click="save(integration)">
            {{ saving[integration.provider] ? t('saving') : t('mkSave') }}
          </button>
          <button class="adm-btn" @click="test(integration)">{{ t('mkTest') }}</button>
        </div>
        <p v-if="integration.updatedAt" class="mt-2 text-xs adm-muted">
          {{ t('mkUpdated') }} {{ formatDate(integration.updatedAt) }}
        </p>
      </section>
    </div>
  </div>
</template>
