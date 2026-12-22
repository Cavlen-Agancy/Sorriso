import arCopy from '../data/copy.ar.json'
import enCopy from '../data/copy.en.json'

/**
 * The design copy blocks (service list, contact details, facts, approach) are
 * rendered as data rather than as single translated strings. They are read
 * from plain JSON because vue-i18n compiles locale files into message ASTs.
 * Regenerate with `pnpm --filter @sorriso/web sync:copy`.
 */
export function useCopy() {
  const { locale } = useI18n()
  return computed<Record<string, any>>(() => (locale.value === 'ar' ? arCopy : enCopy) as Record<string, any>)
}
