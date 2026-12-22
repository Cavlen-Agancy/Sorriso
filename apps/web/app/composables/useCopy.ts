import arMessages from '../../i18n/locales/ar.json'
import enMessages from '../../i18n/locales/en.json'

/** vue-i18n needs '@' escaped in message sources; the design copy is data, so undo it here. */
function unescapeCopy(value: unknown): unknown {
  if (typeof value === 'string') return value.replace(/\{'@'\}/g, '@')
  if (Array.isArray(value)) return value.map(unescapeCopy)
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value as Record<string, unknown>).map(([k, v]) => [k, unescapeCopy(v)]))
  }
  return value
}

const AR = unescapeCopy(arMessages) as Record<string, any>
const EN = unescapeCopy(enMessages) as Record<string, any>

/** Plain access to the design copy (structured blocks) without the i18n compiler. */
export function useCopy() {
  const { locale } = useI18n()
  return computed<Record<string, any>>(() => (locale.value === 'ar' ? AR : EN))
}
