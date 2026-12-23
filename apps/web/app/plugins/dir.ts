/**
 * The document itself follows the chosen language: lang and dir on <html>, not
 * only on a wrapper. Without this the page keeps RTL in English and the scroll
 * bar, focus order and any portal render on the wrong side.
 */
export default defineNuxtPlugin(() => {
  const { locale } = useI18n()
  useHead({
    htmlAttrs: {
      lang: computed(() => (locale.value === 'ar' ? 'ar' : 'en')),
      dir: computed(() => (locale.value === 'ar' ? 'rtl' : 'ltr')),
    },
  })
})
