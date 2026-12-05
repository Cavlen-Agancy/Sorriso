/**
 * Catalog content fallback policy.
 *
 * The app is English-only. Catalog rows may still carry legacy `de` copy; it
 * is ignored here. `ar` is retained only so legacy rows remain readable and
 * is never used as an active UI locale.
 */

export interface LocalizedContent {
  de?: string | null
  en?: string | null
  ar?: string | null
}

function clean(value: string | null | undefined): string {
  return typeof value === 'string' ? value.trim() : ''
}

/**
 * Pick the best available text for a locale.
 * Order: requested locale → English → Arabic → fallback.
 */
export function localizedText(
  locale: string | undefined | null,
  value: LocalizedContent,
  fallback = '',
): string {
  const en = clean(value.en)
  const ar = clean(value.ar)

  if (locale === 'ar') return ar || en || fallback
  return en || ar || fallback
}
