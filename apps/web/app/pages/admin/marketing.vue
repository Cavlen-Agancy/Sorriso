<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin-auth', perm: 'MANAGE_MARKETING' })

interface Integration {
  provider: 'META_PIXEL' | 'GA4' | 'GOOGLE_ADS' | 'TIKTOK_PIXEL'
  trackingId: string | null
  isEnabled: boolean
  updatedAt: string | null
  status: 'unconfigured' | 'configured_unverified' | 'connected'
  formatValid: boolean | null
  verifiedAt: string | null
  verifiedEvent: string | null
  verifyRequestedAt: string | null
}

interface HistoryEntry {
  id: string
  action: string
  createdAt: string
  actor: string
}

const api = useApi()
const { can } = useAdminAuth()
const { t, formatDate, formatClock } = useAdminI18n()

const integrations = ref<Integration[]>([])
const events = ref<Array<{ event: string; when: string }>>([])
const loading = ref(true)
const error = ref('')
const notice = ref('')
const saving = ref<Record<string, boolean>>({})
const testing = ref<Record<string, boolean>>({})
const testHint = ref<Record<string, string>>({})
const history = ref<Record<string, HistoryEntry[]>>({})

const PROVIDER_LABELS: Record<string, string> = {
  META_PIXEL: 'Meta Pixel',
  GA4: 'Google Analytics 4',
  GOOGLE_ADS: 'Google Ads',
  TIKTOK_PIXEL: 'TikTok Pixel',
}

const PLACEHOLDERS: Record<string, string> = {
  META_PIXEL: '123456789012345',
  GA4: 'G-XXXXXXXXXX',
  GOOGLE_ADS: 'AW-XXXXXXXXX',
  TIKTOK_PIXEL: 'CXXXXXXXXXXXXXXXXX',
}

async function load() {
  loading.value = true
  error.value = ''
  try {
    const result = await api.get<{ integrations: Integration[]; events: Array<{ event: string; when: string }> }>('/admin/marketing/integrations')
    integrations.value = result.integrations
    events.value = result.events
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
    notice.value = `${PROVIDER_LABELS[integration.provider]} — ${t('mkSaved')}`
    await load()
  } catch (err) {
    error.value = errorText(err)
  } finally {
    saving.value = { ...saving.value, [integration.provider]: false }
  }
}

async function startTest(integration: Integration) {
  testing.value = { ...testing.value, [integration.provider]: true }
  error.value = ''
  notice.value = ''
  testHint.value = { ...testHint.value, [integration.provider]: t('mkTestWaiting') }
  try {
    const result = await api.post<{ url: string; expiresAt: string }>(`/admin/marketing/integrations/${integration.provider}/test`)
    window.open(result.url, '_blank', 'noopener')
    // Watch the record itself; nothing is marked connected until the site reports.
    const startedAt = integration.verifiedAt
    for (let attempt = 0; attempt < 40; attempt += 1) {
      await new Promise((resolve) => setTimeout(resolve, 3000))
      const refreshed = await api.get<{ integrations: Integration[] }>('/admin/marketing/integrations')
      const row = refreshed.integrations.find((entry) => entry.provider === integration.provider)
      if (row && row.verifiedAt && row.verifiedAt !== startedAt) {
        integrations.value = refreshed.integrations
        testHint.value = { ...testHint.value, [integration.provider]: t('mkTestDone') }
        await loadHistory(integration.provider)
        break
      }
    }
  } catch (err) {
    error.value = errorText(err)
    testHint.value = { ...testHint.value, [integration.provider]: '' }
  } finally {
    testing.value = { ...testing.value, [integration.provider]: false }
  }
}

async function loadHistory(provider: string) {
  try {
    const result = await api.get<{ history: HistoryEntry[] }>(`/admin/marketing/integrations/${provider}/history`)
    history.value = { ...history.value, [provider]: result.history }
  } catch {
    history.value = { ...history.value, [provider]: [] }
  }
}

const EVENT_KEYS: Record<string, string> = {
  PageView: 'mkEventPageView',
  ViewService: 'mkEventViewService',
  BookingStarted: 'mkEventBookingStarted',
  BookingSubmitted: 'mkEventBookingSubmitted',
}

function eventWhen(event: string): string {
  const key = EVENT_KEYS[event]
  return key ? t(key as never) : event
}

function statusLabel(integration: Integration): string {
  if (integration.status === 'connected') return t('mkStatusConnected')
  if (integration.status === 'configured_unverified') return t('mkStatusConfigured')
  return t('mkStatusUnconfigured')
}

function statusDetail(integration: Integration): string {
  if (integration.status === 'connected') {
    const when = integration.verifiedAt ? `${formatDate(integration.verifiedAt)}` : ''
    return `${t('mkStatusConnectedNote')}${when ? ` · ${when}` : ''}`
  }
  if (integration.status === 'configured_unverified') return t('mkStatusConfiguredNote')
  return t('mkStatusUnconfiguredNote')
}

onMounted(async () => {
  await load()
  for (const integration of integrations.value) await loadHistory(integration.provider)
})
</script>

<template>
  <div>
    <header class="adm-page-head">
      <div>
        <h1 class="adm-page-title">{{ t('navMarketing') }}</h1>
        <p class="adm-page-sub">{{ t('mkIntro') }}</p>
      </div>
      <div class="adm-page-actions">
        <button class="adm-btn" type="button" :disabled="loading" @click="load">{{ t('refresh') }}</button>
      </div>
    </header>

    <p v-if="error" class="adm-alert adm-alert--error mb-3">{{ error }}</p>
    <p v-if="notice" class="adm-alert adm-alert--ok mb-3">{{ notice }}</p>
    <p v-if="loading" class="adm-page-sub">{{ t('loading') }}</p>

    <template v-else>
      <section class="grid gap-4 md:grid-cols-2">
        <article v-for="integration in integrations" :key="integration.provider" class="adm-card p-4">
          <div class="mb-3 flex items-start justify-between gap-3">
            <div>
              <h2 class="font-bold">{{ PROVIDER_LABELS[integration.provider] }}</h2>
              <p class="mt-1 text-[12px] adm-muted">{{ t('mkEventsSent') }}: PageView · ViewService · BookingStarted · BookingSubmitted</p>
            </div>
            <span
              class="adm-badge"
              :class="integration.status === 'connected' ? 'adm-badge--confirmed' : integration.status === 'configured_unverified' ? 'adm-badge--pending' : 'bg-[#F5F8F9] adm-muted'"
            >
              {{ statusLabel(integration) }}
            </span>
          </div>

          <p class="mb-3 text-[12.5px]" :class="integration.status === 'connected' ? 'text-[#1F6B4A]' : 'adm-muted'">
            {{ statusDetail(integration) }}
          </p>

          <label class="adm-label" :for="`id-${integration.provider}`">{{ t('mkTrackingId') }}</label>
          <input
            :id="`id-${integration.provider}`"
            v-model="integration.trackingId"
            class="adm-input mb-1"
            :placeholder="PLACEHOLDERS[integration.provider]"
            dir="ltr"
            :disabled="!can('MANAGE_MARKETING')"
          >
          <p v-if="integration.trackingId && integration.formatValid === false" class="mb-2 text-[12px] font-semibold text-[#B3261E]">
            {{ t('mkFormatWrong') }}
          </p>
          <p v-else class="mb-2 text-[12px] adm-muted">{{ t('mkFormatHint') }}</p>

          <label class="mb-3 flex items-center gap-2 text-sm font-semibold">
            <input v-model="integration.isEnabled" type="checkbox" :disabled="!can('MANAGE_MARKETING')"> {{ t('mkEnabledLabel') }}
          </label>

          <div class="flex flex-wrap gap-2">
            <button
              v-if="can('MANAGE_MARKETING')"
              class="adm-btn adm-btn--primary"
              type="button"
              :disabled="saving[integration.provider]"
              @click="save(integration)"
            >
              {{ saving[integration.provider] ? t('saving') : t('mkSave') }}
            </button>
            <button
              class="adm-btn"
              type="button"
              :disabled="!integration.trackingId || !integration.isEnabled || testing[integration.provider]"
              @click="startTest(integration)"
            >
              {{ testing[integration.provider] ? t('mkTesting') : t('mkTest') }}
            </button>
          </div>
          <p v-if="testHint[integration.provider]" class="mt-2 text-[12px] adm-muted">{{ testHint[integration.provider] }}</p>

          <details v-if="(history[integration.provider] ?? []).length" class="mt-3">
            <summary class="cursor-pointer text-[12.5px] font-semibold">{{ t('mkHistory') }}</summary>
            <ul class="mt-2 space-y-1 text-[12px] adm-muted">
              <li v-for="entry in history[integration.provider]" :key="entry.id">
                {{ formatDate(entry.createdAt) }} · {{ entry.action }} · {{ entry.actor }}
              </li>
            </ul>
          </details>
        </article>
      </section>

      <section class="adm-card mt-4 p-4">
        <h2 class="mb-2 font-bold">{{ t('mkEventMap') }}</h2>
        <p class="mb-3 text-[12.5px] adm-muted">{{ t('mkEventMapNote') }}</p>
        <ul class="space-y-2 text-sm">
          <li v-for="row in events" :key="row.event" class="flex flex-wrap items-baseline gap-2">
            <code class="rounded bg-[#F5F8F9] px-1.5 py-0.5 text-[12.5px] font-bold" dir="ltr">{{ row.event }}</code>
            <span class="adm-muted">{{ eventWhen(row.event) }}</span>
          </li>
        </ul>
      </section>

      <section class="adm-card mt-4 p-4">
        <h2 class="mb-2 font-bold">{{ t('mkConsentTitle') }}</h2>
        <p class="text-[13px] adm-muted">{{ t('mkConsentBody') }}</p>
      </section>
    </template>
  </div>
</template>
