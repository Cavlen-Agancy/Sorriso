const apiOrigin = process.env.API_ORIGIN ?? 'http://localhost:4000'
// Link previews need an absolute image URL. It is baked at build time from the
// public origin the deploy passes in, so no runtime composable is involved.
const publicOrigin = process.env.NUXT_PUBLIC_SITE_URL || 'https://sorriso.2.24.50.216.sslip.io'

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
    // Ship pre-compressed copies of the public assets: without this the JS and
    // CSS went out uncompressed (~340 KB on a first visit) while the HTML did not.
    compressPublicAssets: { gzip: true, brotli: true },
    routeRules: {
      '/_nuxt/**': { headers: { 'cache-control': 'public, max-age=31536000, immutable' } },
      // Photos, fonts and the logo never change under the same name: keep them
      // on the device instead of re-downloading them on every visit.
      '/images/**': { headers: { 'cache-control': 'public, max-age=31536000, immutable' } },
      '/brand/**': { headers: { 'cache-control': 'public, max-age=31536000, immutable' } },
      '/fonts/**': { headers: { 'cache-control': 'public, max-age=31536000, immutable' } },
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
      // Link previews: absolute URLs, JPEG, 1200x630 — what WhatsApp and
      // Facebook actually read. Baked at build time so no runtime code is involved.
      meta: [
        { property: 'og:image', content: `${publicOrigin}/og-cover.jpg` },
        { property: 'og:image:width', content: '1200' },
        { property: 'og:image:height', content: '630' },
        { property: 'og:image:alt', content: 'عيادات سوريسو لطب الأسنان' },
        { property: 'og:type', content: 'website' },
        { name: 'twitter:card', content: 'summary_large_image' },
        { name: 'twitter:image', content: `${publicOrigin}/og-cover.jpg` },
      ],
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
