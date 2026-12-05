// Applies the remembered admin language (cookie set by the header switch) on
// both server and client so the first render already uses the right language.
export default defineNuxtRouteMiddleware(() => {
  const { locale, setLocale } = useI18n()
  const cookie = useCookie<string | null>('sorriso-locale', {
    maxAge: 60 * 60 * 24 * 365,
    sameSite: 'lax',
    path: '/',
  })
  const wanted = cookie.value
  if ((wanted === 'ar' || wanted === 'en') && wanted !== locale.value) {
    return setLocale(wanted)
  }
})
