// https://nuxt.com/docs/api/configuration/nuxt-config
import { fileURLToPath } from 'node:url'

const isLaunchMode = process.env.NUXT_PUBLIC_LAUNCH_MODE === 'true'
// Frontend-only static deploys (e.g. Cloudflare Pages) build as an SPA so the
// build never needs the backend database or server API routes.
const isStaticFrontend = process.env.NUXT_STATIC_FRONTEND === 'true'

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: !isStaticFrontend },
  ssr: !isStaticFrontend,

  nitro: {
    // Sanitizes 404 responses (no stack traces). See server/error-handler.ts.
    errorHandler: fileURLToPath(new URL('./server/error-handler.ts', import.meta.url)),
    compressPublicAssets: true,
    minify: true,
  },

  vite: {
    server: {
      // Allow Cloudflare Quick Tunnel hostnames in dev (public demo URLs).
      allowedHosts: ['.trycloudflare.com'],
    },
  },

  css: ['~/assets/css/main.css', '~/assets/css/redesign.css'],

  app: {
    pageTransition: { name: 'page', mode: 'out-in' },
  },

  runtimeConfig: {
    // Server-only. Min 32 chars; enforced in server/utils/auth.ts.
    sessionPassword: '',
    // AUDIT P3-14: optional internal token for verbose health output.
    healthToken: '',
    // AUDIT P3-18: optional internal token for the metrics endpoint.
    metricsToken: '',
    public: {
      launchMode: isLaunchMode,
      // Build-time marker mirrored at runtime so deployment checks can detect a
      // mismatch between the image build and the runtime environment.
      launchModeBuild: isLaunchMode,
      // Firebase web config (public keys only). Overridden by
      // NUXT_PUBLIC_FIREBASE_* env vars. Empty = push disabled (graceful).
      firebaseApiKey: '',
      firebaseAuthDomain: '',
      firebaseMessagingSenderId: '',
      firebaseAppId: '',
      firebaseVapidKey: '',
      // Canonical public site URL (e.g. https://sorriso.com).
      siteUrl: '',
    },
  },

  modules: [
    '@nuxtjs/tailwindcss',
    '@nuxtjs/color-mode',
    '@nuxtjs/i18n',
    '@pinia/nuxt',
  ],

  colorMode: {
    classSuffix: '',
    preference: 'light',
    fallback: 'light',
    storageKey: 'sorriso-color-mode',
  },

  // Dozens of route chunks were being prefetched on first paint over an
  // HTTP/1.1 connection; prefetch on hover/focus instead of on visibility.
  experimental: {
    defaults: {
      nuxtLink: {
        prefetchOn: { visibility: false },
      },
    },
  },

  i18n: {
    vueI18n: './i18n.config.ts',
    // Absolute base so hreflang/canonical SEO tags resolve.
    baseUrl: process.env.NUXT_PUBLIC_SITE_URL || 'https://sorriso.2.24.50.216.sslip.io',
    defaultLocale: 'ar',
    locales: [
      { code: 'en', language: 'en-US', name: 'English', dir: 'ltr' },
      { code: 'ar', language: 'ar-EG', name: 'العربية', dir: 'rtl' },
    ],
    strategy: 'no_prefix',
    detectBrowserLanguage: false,
  },
})
