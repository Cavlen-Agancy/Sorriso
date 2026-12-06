<script setup lang="ts">
// Catch-all not-found page.
// The Nuxt error component (app/error.vue) does not render on this deployment:
// unmatched routes answer with a 45-byte bare fallback, so users were getting
// Nuxt's default blue English error screen. A normal page route renders through
// the usual layout and cannot hit that path.
setResponseStatus(404)

useHead(() => ({
  title: 'الصفحة غير موجودة | عيادات سوريسو',
  meta: [{ name: 'robots', content: 'noindex' }],
}))
</script>

<template>
  <main class="mx-auto flex min-h-[70vh] w-full max-w-3xl flex-col items-center justify-center px-4 py-16 text-center">
    <div class="w-full rounded-3xl border border-line bg-paper p-8 shadow-sm dark:border-white/10 dark:bg-surface sm:p-12">
      <p class="font-display text-6xl font-semibold leading-none text-ink dark:text-white">404</p>
      <h1 class="mt-4 font-heading text-2xl font-semibold text-ink dark:text-white sm:text-3xl">الصفحة غير موجودة</h1>
      <p class="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ink-muted dark:text-blue-100/80">
        الرابط اللي فتحته مش موجود أو اتغيّر. تقدر ترجع للرئيسية أو تحجز موعدك على طول.
      </p>
      <div class="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
        <NuxtLink
          to="/"
          class="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-primary px-7 text-sm font-bold text-on-primary transition hover:bg-primary/90 sm:w-auto"
        >
          العودة للرئيسية
        </NuxtLink>
        <NuxtLink
          to="/#care"
          class="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-accent px-7 text-sm font-bold text-ink transition hover:bg-accent/90 sm:w-auto"
        >
          احجز موعدك
        </NuxtLink>
      </div>
      <p class="mt-8 text-xs text-ink-muted dark:text-blue-100/60" dir="ltr">Page not found · Sorriso Clinics</p>
    </div>
  </main>
</template>
