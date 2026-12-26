const apiOrigin = process.env.API_ORIGIN ?? 'http://localhost:4000'

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  ssr: true,
  devtools: { enabled: false },
  modules: ['@nuxtjs/tailwindcss', '@nuxtjs/i18n'],
  css: ['~/assets/css/fonts.css', '~/assets/css/redesign.css', '~/assets/css/booking.css', '~/assets/css/admin.css', '~/assets/css/admin-overview.css'],
  // Emit classic `@media (max-width: ...)` instead of the modern range syntax
  // (`@media (width<=860px)`), which older engines ignore — ignoring it drops
  // every mobile rule and leaves the desktop layout at phone widths.
  // HTML must always be revalidated: a cached document that points at a
  // hashed stylesheet from the previous build renders completely unstyled.
  // Hashed assets keep their immutable cache.
  nitro: {
    routeRules: {
      '/_nuxt/**': { headers: { 'cache-control': 'public, max-age=31536000, immutable' } },
      '/**': { headers: { 'cache-control': 'no-cache, must-revalidate' } },
    },
  },
  vite: {
    build: {
      cssTarget: ['chrome87', 'firefox78', 'safari14', 'edge88'],
    },
  },
  app: {
    head: {
      htmlAttrs: { lang: 'ar', dir: 'rtl' },
      link: [
        { rel: 'icon', type: 'image/png', href: '/favicon.png' },
        { rel: 'preload', as: 'font', type: 'font/woff2', href: '/fonts/cairo-700-arabic.woff2', crossorigin: 'anonymous' },
        { rel: 'preload', as: 'font', type: 'font/woff2', href: '/fonts/cairo-400-arabic.woff2', crossorigin: 'anonymous' },
      ],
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
