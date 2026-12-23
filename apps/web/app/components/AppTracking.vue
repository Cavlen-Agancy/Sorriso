<script setup lang="ts">
/**
 * Loads advertising / analytics pixels only after marketing consent is given.
 * IDs come from the database through the API, never from the code.
 *
 * What is sent is fixed here and nothing else: the page path, the page title,
 * and for a service page its slug and duration. No name, phone, email, notes or
 * appointment reference ever reaches a platform.
 *
 * A dashboard test run arrives as ?tracking_test=<token>: the site loads the
 * pixel, sends one test event and reports back, and only that report can mark
 * the integration connected.
 */
const { state } = useConsent()
const api = useApi()
const route = useRoute()
const loaded = useState<boolean>('tracking-loaded', () => false)
const disabled = useState<boolean>('tracking-disabled', () => false)
const fired = useState<string[]>('tracking-fired', () => [])
const testNotice = useState<string>('tracking-test-notice', () => '')

interface Integration {
  provider: 'META_PIXEL' | 'GA4' | 'GOOGLE_ADS' | 'TIKTOK_PIXEL'
  trackingId: string | null
}

const SCRIPT_IDS = ['meta-pixel', 'ga4-src', 'ga4-init', 'gads-src', 'gads-init', 'tiktok-pixel']

function injectScript(src: string, id: string) {
  if (document.getElementById(id)) return
  const script = document.createElement('script')
  script.id = id
  script.async = true
  script.src = src
  document.head.appendChild(script)
}

function injectInline(code: string, id: string) {
  if (document.getElementById(id)) return
  const script = document.createElement('script')
  script.id = id
  script.text = code
  document.head.appendChild(script)
}

function currentServiceSlug(): string | null {
  const match = route.path.match(/^\/(?:en\/)?services\/([^/]+)$/)
  return match ? match[1]! : null
}

/** The only parameters any platform ever receives. */
function params(): Record<string, string | number> {
  const slug = currentServiceSlug()
  const payload: Record<string, string | number> = {
    page_path: route.path,
    page_title: typeof document !== 'undefined' ? document.title : '',
  }
  if (slug) payload.service = slug
  return payload
}

function send(event: string, extra: Record<string, string | number> = {}) {
  if (disabled.value || !state.value.marketing) return
  const data = { ...params(), ...extra }
  const w = window as unknown as {
    fbq?: (...args: unknown[]) => void
    gtag?: (...args: unknown[]) => void
    ttq?: { track?: (name: string, data: unknown) => void }
  }
  try {
    w.fbq?.('track', event, data)
    w.gtag?.('event', event, data)
    w.ttq?.track?.(event, data)
  } catch {
    // A blocked pixel must never break the page.
  }
}

function once(key: string): boolean {
  if (fired.value.includes(key)) return false
  fired.value = [...fired.value, key]
  return true
}

async function loadPixels() {
  if (!import.meta.client || !state.value.marketing || loaded.value || disabled.value) return
  loaded.value = true
  const token = typeof route.query.tracking_test === 'string' ? route.query.tracking_test : ''
  let integrations: Integration[] = []
  let test: { token: string; provider: string } | null = null
  try {
    const result = await api.get<{ integrations: Integration[]; test: { token: string; provider: string } | null }>(
      '/public/tracking',
      token ? { token } : undefined,
    )
    integrations = result.integrations
    test = result.test
  } catch {
    return
  }

  for (const integration of integrations) {
    const id = integration.trackingId
    if (!id) continue
    if (integration.provider === 'META_PIXEL') {
      injectInline(
        `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${id}');`,
        'meta-pixel',
      )
    } else if (integration.provider === 'GA4') {
      injectScript(`https://www.googletagmanager.com/gtag/js?id=${id}`, 'ga4-src')
      injectInline(
        `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${id}',{anonymize_ip:true,send_page_view:false});`,
        'ga4-init',
      )
    } else if (integration.provider === 'GOOGLE_ADS') {
      injectScript(`https://www.googletagmanager.com/gtag/js?id=${id}`, 'gads-src')
      injectInline(
        `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${id}');`,
        'gads-init',
      )
    } else if (integration.provider === 'TIKTOK_PIXEL') {
      injectInline(
        `!function(w,d,t){w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie"];ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.load=function(e){var n="https://analytics.tiktok.com/i18n/pixel/events.js";ttq._i=ttq._i||{};ttq._i[e]=[];ttq._i[e]._u=n;ttq._t=ttq._t||{};ttq._t[e]=+new Date;ttq._o=ttq._o||{};ttq._o[e]={};var o=d.createElement("script");o.type="text/javascript";o.async=!0;o.src=n+"?sdkid="+e+"&lib="+t;var a=d.getElementsByTagName("script")[0];a.parentNode.insertBefore(o,a)};ttq.load('${id}');}(window,document,'ttq');`,
        'tiktok-pixel',
      )
    }
  }

  sendPageView()

  if (test) {
    // The dashboard only sees "connected" when the platform's own object is on
    // the page and one event was sent from here.
    const event = 'PageView'
    const ready = await waitForPixel(test.provider)
    if (!ready) {
      testNotice.value = `${test.provider} · script did not load`
      return
    }
    send(event)
    try {
      await api.post('/public/tracking/verify', { token: test.token, event })
      testNotice.value = `${test.provider} · ${event} sent`
    } catch (error) {
      testNotice.value = `${test.provider} · ${(error as Error).message}`
    }
  }
}

/** Waits for the platform's global to appear, which means its script really ran. */
async function waitForPixel(provider: string): Promise<boolean> {
  const w = window as unknown as Record<string, unknown>
  const key = provider === 'META_PIXEL' ? 'fbq' : provider === 'TIKTOK_PIXEL' ? 'ttq' : 'gtag'
  for (let attempt = 0; attempt < 25; attempt += 1) {
    if (typeof w[key] === 'function') return true
    await new Promise((resolve) => setTimeout(resolve, 200))
  }
  return false
}

function sendPageView() {
  if (once(`PageView:${route.path}`)) send('PageView')
}

function sendRouteEvent() {
  if (!state.value.marketing || disabled.value) return
  sendPageView()
  const slug = currentServiceSlug()
  if (slug && once(`ViewService:${slug}`)) send('ViewService')
  if (/^\/(en\/)?booking/.test(route.path) && once(`BookingStarted:${route.path}`)) send('BookingStarted')
}

/** Consent withdrawn: stop sending and take the pixels off the page. */
function unloadPixels() {
  if (!import.meta.client) return
  disabled.value = true
  for (const id of SCRIPT_IDS) document.getElementById(id)?.remove()
  const w = window as unknown as Record<string, unknown>
  delete w.fbq
  delete w.ttq
  delete w.dataLayer
  loaded.value = false
  fired.value = []
}

function onBookingSubmitted(event: Event) {
  const detail = (event as CustomEvent<{ service?: string; duration?: number }>).detail ?? {}
  const extra: Record<string, string | number> = {}
  if (detail.service) extra.service = detail.service
  if (detail.duration) extra.duration = detail.duration
  send('BookingSubmitted', extra)
}

onMounted(() => {
  void loadPixels()
  window.addEventListener('sorriso:booking-submitted', onBookingSubmitted)
})
onBeforeUnmount(() => {
  window.removeEventListener('sorriso:booking-submitted', onBookingSubmitted)
})

watch(() => state.value.marketing, (allowed) => {
  if (allowed) void loadPixels()
  else unloadPixels()
})

watch(() => route.path, () => sendRouteEvent())
</script>

<template>
  <span class="hidden" aria-hidden="true" />
  <p v-if="testNotice" class="tracking-test-note" role="status">
    {{ testNotice }}
  </p>
</template>

<style scoped>
.tracking-test-note {
  position: fixed;
  inset-block-start: 12px;
  inset-inline-start: 12px;
  z-index: 120;
  padding: 8px 12px;
  border-radius: 10px;
  background: #123a52;
  color: #fffcf5;
  font-size: 12px;
  font-weight: 700;
}
</style>
