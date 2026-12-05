// Applies the admin language choice saved by the header switch. Runs on the
// server and the client so the first render already uses the saved language
// (no flash of Arabic before an English page). No route middleware: this only
// touches the i18n locale ref, so it cannot interfere with routing.
export default defineNuxtPlugin((nuxtApp) => {
  const cookie = useCookie<string | null>('sorriso-locale', {
    maxAge: 60 * 60 * 24 * 365,
    sameSite: 'lax',
    path: '/',
  })
  const wanted = cookie.value
  if (wanted !== 'ar' && wanted !== 'en') return

  const i18n = nuxtApp.$i18n as unknown as { locale: { value: string } } | undefined
  try {
    if (i18n && i18n.locale.value !== wanted) {
      i18n.locale.value = wanted
    }
  }
  catch {
    // Never let a language preference break rendering.
  }
})
