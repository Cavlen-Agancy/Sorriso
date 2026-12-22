<script setup lang="ts">
/**
 * Loads advertising / analytics pixels only after marketing consent is given.
 * IDs come from the database through the API, never from the code.
 * No patient data is ever passed to these platforms.
 */
const { state } = useConsent()
const api = useApi()
const loaded = useState<boolean>('tracking-loaded', () => false)

interface Integration {
  provider: 'META_PIXEL' | 'GA4' | 'GOOGLE_ADS' | 'TIKTOK_PIXEL'
  trackingId: string | null
}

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

async function loadPixels() {
  if (!import.meta.client || !state.value.marketing || loaded.value) return
  loaded.value = true
  let integrations: Integration[] = []
  try {
    const result = await api.get<{ integrations: Integration[] }>('/public/tracking')
    integrations = result.integrations
  } catch {
    return
  }

  for (const integration of integrations) {
    const id = integration.trackingId
    if (!id) continue
    if (integration.provider === 'META_PIXEL') {
      injectInline(
        `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${id}');fbq('track','PageView');`,
        'meta-pixel',
      )
    } else if (integration.provider === 'GA4') {
      injectScript(`https://www.googletagmanager.com/gtag/js?id=${id}`, 'ga4-src')
      injectInline(
        `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${id}',{anonymize_ip:true});`,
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
        `!function(w,d,t){w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie"];ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.load=function(e){var n="https://analytics.tiktok.com/i18n/pixel/events.js";ttq._i=ttq._i||{};ttq._i[e]=[];ttq._i[e]._u=n;ttq._t=ttq._t||{};ttq._t[e]=+new Date;ttq._o=ttq._o||{};ttq._o[e]={};var o=d.createElement("script");o.type="text/javascript";o.async=!0;o.src=n+"?sdkid="+e+"&lib="+t;var a=d.getElementsByTagName("script")[0];a.parentNode.insertBefore(o,a)};ttq.load('${id}');ttq.page()}(window,document,'ttq');`,
        'tiktok-pixel',
      )
    }
  }
}

onMounted(loadPixels)
watch(() => state.value.marketing, (allowed) => {
  if (allowed) void loadPixels()
})
</script>

<template>
  <span class="hidden" aria-hidden="true" />
</template>
