<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin-auth' })

interface Integration {
  provider: 'META_PIXEL' | 'GA4' | 'GOOGLE_ADS' | 'TIKTOK_PIXEL'
  trackingId: string | null
  isEnabled: boolean
  updatedAt: string | null
}

const api = useApi()
const { can } = useAdminAuth()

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
  META_PIXEL: '15-digit pixel ID',
  GA4: 'G-XXXXXXXXXX',
  GOOGLE_ADS: 'AW-XXXXXXXXX',
  TIKTOK_PIXEL: 'TikTok pixel ID',
}

async function load() {
  loading.value = true
  error.value = ''
  try {
    const result = await api.get<{ integrations: Integration[] }>('/admin/marketing/integrations')
    integrations.value = result.integrations
  } catch (err) {
    error.value = (err as Error).message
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
    notice.value = `${LABELS[integration.provider]} saved`
    await load()
  } catch (err) {
    error.value = (err as Error).message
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
    error.value = (err as Error).message
  }
}

onMounted(load)
</script>

<template>
  <div>
    <header class="mb-5">
      <h1 class="text-2xl font-bold">Marketing &amp; tracking</h1>
      <p class="text-sm text-ink-muted">
        Pixels load only after a visitor accepts marketing cookies. Patient names, phone numbers and appointment
        details are never sent to these platforms.
      </p>
    </header>

    <p v-if="error" class="mb-3 rounded border border-[#f0c9c6] bg-[#FDECEA] p-3 text-sm text-[#8a1c14]">{{ error }}</p>
    <p v-if="notice" class="mb-3 rounded border border-[#cfe6d8] bg-[#E7F5EC] p-3 text-sm text-[#14532d]">{{ notice }}</p>
    <p v-if="loading" class="text-sm text-ink-muted">Loading…</p>

    <div class="grid gap-4 md:grid-cols-2">
      <section v-for="integration in integrations" :key="integration.provider" class="adm-card p-4">
        <div class="mb-3 flex items-center justify-between">
          <h2 class="font-bold">{{ LABELS[integration.provider] }}</h2>
          <span class="adm-badge" :class="integration.isEnabled ? 'bg-[#D8F0E0] text-[#14532d]' : 'bg-sand text-ink-muted'">
            {{ integration.isEnabled ? 'Enabled' : 'Disabled' }}
          </span>
        </div>

        <label class="adm-label">Tracking ID</label>
        <input v-model="integration.trackingId" class="adm-input mb-3" :placeholder="PLACEHOLDERS[integration.provider]" dir="ltr" :disabled="!can('MANAGE_MARKETING')">

        <label class="mb-3 flex items-center gap-2 text-sm font-semibold">
          <input v-model="integration.isEnabled" type="checkbox" :disabled="!can('MANAGE_MARKETING')"> Enabled
        </label>

        <div class="flex gap-2">
          <button v-if="can('MANAGE_MARKETING')" class="adm-btn adm-btn--primary" :disabled="saving[integration.provider]" @click="save(integration)">
            {{ saving[integration.provider] ? 'Saving…' : 'Save' }}
          </button>
          <button class="adm-btn" @click="test(integration)">Test</button>
        </div>
        <p v-if="integration.updatedAt" class="mt-2 text-xs text-ink-muted">
          Updated {{ new Date(integration.updatedAt).toLocaleString() }}
        </p>
      </section>
    </div>
  </div>
</template>
