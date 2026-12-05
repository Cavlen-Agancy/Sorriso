/**
 * Applies admin-configured brand colors as CSS variables.
 * Mode-aware: uses Sorriso brand palette tokens (Blue #246C95, Yellow #FCCE0C, Navy #123A52).
 * Defaults match the Sorriso design tokens in assets/css/main.css.
 */
function hexToChannels(hex: string): string {
  const h = hex.replace('#', '')
  const n = (i: number) => parseInt(h.slice(i, i + 2), 16)
  return `${n(0)} ${n(2)} ${n(4)}`
}

const SORRISO_BLUE = '#246C95'
const SORRISO_BLUE_CHANNELS = '36 108 149'
const SORRISO_YELLOW = '#FCCE0C'
const SORRISO_YELLOW_CHANNELS = '252 206 12'
const SORRISO_NAVY = '#123A52'
const INK_CHANNELS = '15 35 48'
const WHITE_CHANNELS = '255 255 255'

export default defineNuxtPlugin(async () => {
  const HEX_RE = /^#[0-9a-fA-F]{6}$/
  try {
    const general = await $fetch<{
      primaryDarkColor?: string
      primaryColor?: string
      accentColor?: string
    }>('/api/settings/general')

    const primaryDark = HEX_RE.test(String(general?.primaryDarkColor || '')) && general!.primaryDarkColor !== '#050808' ? general!.primaryDarkColor! : SORRISO_NAVY
    const primary = HEX_RE.test(String(general?.primaryColor || '')) && general!.primaryColor !== '#050808' ? general!.primaryColor! : SORRISO_BLUE
    const accent = HEX_RE.test(String(general?.accentColor || '')) && general!.accentColor !== '#050808' ? general!.accentColor! : SORRISO_YELLOW

    if (import.meta.client) {
      const root = document.documentElement
      const applyForMode = (dark: boolean) => {
        root.style.setProperty('--primary', hexToChannels(primary))
        root.style.setProperty('--on-primary', WHITE_CHANNELS)
        root.style.setProperty('--accent', hexToChannels(accent))
        root.style.setProperty('--on-accent', INK_CHANNELS)

        root.style.setProperty('--color-primary-dark', primaryDark)
        root.style.setProperty('--color-primary', primary)
        root.style.setProperty('--color-accent', accent)
      }

      const colorMode = useColorMode()
      applyForMode(colorMode.value === 'dark')
      watch(() => colorMode.value, v => applyForMode(v === 'dark'))
    }
    return { provide: { brandColors: { primaryDark, primary, accent } } }
  }
  catch {
    // Offline / first boot — CSS defaults apply.
  }
})
