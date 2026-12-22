export interface ConsentState {
  analytics: boolean
  marketing: boolean
  decided: boolean
}

const CONSENT_COOKIE = 'sorriso-consent'
const POLICY_VERSION = '1'

export function useConsent() {
  const api = useApi()
  const cookie = useCookie<ConsentState | null>(CONSENT_COOKIE, {
    maxAge: 60 * 60 * 24 * 180,
    sameSite: 'lax',
    path: '/',
    default: () => null,
  })
  const visitor = useCookie<string | null>('sorriso-visitor', {
    maxAge: 60 * 60 * 24 * 365,
    sameSite: 'lax',
    path: '/',
    default: () => null,
  })

  const state = useState<ConsentState>('consent-state', () => ({
    analytics: cookie.value?.analytics ?? false,
    marketing: cookie.value?.marketing ?? false,
    decided: cookie.value?.decided ?? false,
  }))

  watchEffect(() => {
    if (cookie.value) state.value = cookie.value
  })

  function visitorId(): string {
    if (!visitor.value) {
      visitor.value = `v-${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`
    }
    return visitor.value
  }

  async function save(next: { analytics: boolean; marketing: boolean }): Promise<void> {
    const value: ConsentState = { ...next, decided: true }
    cookie.value = value
    state.value = value
    try {
      await api.post('/public/consent', {
        visitorId: visitorId(),
        essential: true,
        analytics: next.analytics,
        marketing: next.marketing,
        policyVersion: POLICY_VERSION,
      })
    } catch {
      // Consent still applies locally even if the record could not be stored.
    }
  }

  function acceptAll() {
    return save({ analytics: true, marketing: true })
  }

  function rejectAll() {
    return save({ analytics: false, marketing: false })
  }

  return { state, save, acceptAll, rejectAll, visitorId }
}
