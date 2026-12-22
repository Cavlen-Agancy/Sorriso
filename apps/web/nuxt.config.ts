const apiOrigin = process.env.API_ORIGIN ?? 'http://localhost:4000'

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  ssr: true,
  devtools: { enabled: false },
  modules: ['@nuxtjs/tailwindcss', '@nuxtjs/i18n'],
  css: ['~/assets/css/redesign.css', '~/assets/css/booking.css', '~/assets/css/admin.css'],
  // Emit classic `@media (max-width: ...)` instead of the modern range syntax
  // (`@media (width<=860px)`), which older engines ignore — ignoring it drops
  // every mobile rule and leaves the desktop layout at phone widths.
  vite: {
    build: {
      cssTarget: ['chrome87', 'firefox78', 'safari14', 'edge88'],
    },
  },
  app: {
    head: {
      htmlAttrs: { lang: 'ar', dir: 'rtl' },
      link: [{ rel: 'icon', type: 'image/png', href: '/favicon.png' }],
    },
  },
  runtimeConfig: {
    apiOrigin,
    public: {
      apiBase: '/api/v1',
      siteUrl: process.env.NUXT_PUBLIC_SITE_URL ?? 'http://localhost:3000',
    },
  },
  routeRules: {
    '/api/v1/**': { proxy: `${apiOrigin}/api/v1/**` },
  },
  i18n: {
    defaultLocale: 'ar',
    strategy: 'prefix_except_default',
    locales: [
      { code: 'ar', language: 'ar-EG', name: 'العربية', dir: 'rtl', file: 'ar.json' },
      { code: 'en', language: 'en-US', name: 'English', dir: 'ltr', file: 'en.json' },
    ],
    detectBrowserLanguage: {
      useCookie: true,
      cookieKey: 'sorriso-locale',
      redirectOn: 'root',
      alwaysRedirect: false,
    },
  },
  experimental: { defaults: { nuxtLink: { prefetchOn: { visibility: false } } } },
  typescript: { strict: true },
})
