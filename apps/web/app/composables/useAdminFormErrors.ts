/**
 * Inline field errors for the dashboard forms.
 *
 * The public booking form shows a styled message in the reader's language; the
 * dashboard used the browser's own validation bubble, which speaks the browser
 * language and disappears as soon as the field changes. This gives the admin
 * the same shape: one message per field, in the dashboard language, focus moved
 * to the first field that needs fixing.
 */
export interface FieldRule {
  value: unknown
  label: string
  kind?: 'text' | 'email' | 'password' | 'number'
  minLength?: number
  min?: number
}

export function useAdminFormErrors() {
  const { t } = useAdminI18n()
  const errors = reactive<Record<string, string>>({})

  function clear() {
    for (const key of Object.keys(errors)) delete errors[key]
  }

  function check(rules: Record<string, FieldRule>): boolean {
    clear()
    for (const [key, rule] of Object.entries(rules)) {
      const raw = rule.value
      const text = typeof raw === 'string' ? raw.trim() : raw
      if (text === '' || text === null || text === undefined) {
        errors[key] = `${rule.label} ${t('apRequired')}`
        continue
      }
      if (rule.kind === 'number' && rule.min !== undefined && Number(text) < rule.min) {
        errors[key] = `${rule.label} ${t('apTooSmall')}`
        continue
      }
      if (rule.kind === 'email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(text))) {
        errors[key] = `${rule.label} ${t('apInvalidEmail')}`
        continue
      }
      if (rule.minLength && String(text).length < rule.minLength) {
        errors[key] = `${rule.label} ${t('apTooShort')}`
      }
    }
    return Object.keys(errors).length === 0
  }

  /** Put the cursor where the problem is, so the message is not just red text. */
  async function focusFirst(scope: HTMLElement | null | undefined) {
    await nextTick()
    const first = Object.keys(errors)[0]
    if (!first || !scope) return
    const field = scope.querySelector<HTMLElement>(`[data-field="${first}"]`)
    field?.focus({ preventScroll: false })
    field?.scrollIntoView({ block: 'center', behavior: 'smooth' })
  }

  return { errors, check, clear, focusFirst }
}
