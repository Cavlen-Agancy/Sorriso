/**
 * Dashboard theme. Light is the default; dark is a choice.
 *
 * The value lives in a cookie rather than localStorage so the server can render
 * the right palette on the first byte — no white flash between pages.
 */
export type AdminTheme = 'light' | 'dark'

const THEME_COOKIE = 'sorriso-admin-theme'

export function useAdminTheme() {
  const cookie = useCookie<AdminTheme | null>(THEME_COOKIE, {
    maxAge: 60 * 60 * 24 * 365,
    sameSite: 'lax',
    path: '/',
    default: () => null,
  })
  const theme = useState<AdminTheme>('admin-theme', () => cookie.value === 'dark' ? 'dark' : 'light')

  watchEffect(() => {
    if (cookie.value === 'dark' || cookie.value === 'light') theme.value = cookie.value
  })

  function setTheme(next: AdminTheme) {
    theme.value = next
    cookie.value = next
  }

  function toggleTheme() {
    setTheme(theme.value === 'dark' ? 'light' : 'dark')
  }

  return { theme, setTheme, toggleTheme }
}
