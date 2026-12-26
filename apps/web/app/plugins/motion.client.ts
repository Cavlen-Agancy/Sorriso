/**
 * Public-site scroll motion. The dashboard never gets it: the CSS is scoped to
 * [data-motion], which only the public layout sets.
 *
 * Each section reveals its own children in a short stagger (70ms apart, capped
 * at five so nothing feels slow), and any image inside scales down from 1.03 as
 * it arrives. Only opacity and transform are touched, so layout never moves.
 *
 * Nothing is hidden by CSS alone: an inline script in the public layout adds
 * `motion-ready` before first paint, and a 6s CSS fallback shows everything even
 * if this observer never runs. Reduced motion removes the class entirely.
 */
const STAGGER_MS = 70
const MAX_STAGGERED = 5

export default defineNuxtPlugin((nuxtApp) => {
  if (typeof window === 'undefined') return

  const root = document.documentElement
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || typeof IntersectionObserver === 'undefined') {
    root.classList.remove('motion-ready')
    return
  }

  let observer: IntersectionObserver | null = null

  /** Marks the elements that take part in the stagger, and the media that scales. */
  function prepare(section: HTMLElement) {
    let items = Array.from(section.children) as HTMLElement[]
    // A section that wraps everything in one shell would stagger as a single
    // block, so reach one level in when that is the case.
    if (items.length <= 1) {
      const inner = section.querySelector<HTMLElement>(':scope > *')
      const children = inner ? (Array.from(inner.children) as HTMLElement[]) : []
      if (children.length > 1) items = children
    }
    items.slice(0, MAX_STAGGERED).forEach((el, index) => {
      el.setAttribute('data-reveal-item', '')
      el.style.setProperty('--reveal-delay', `${index * STAGGER_MS}ms`)
    })
    section.querySelectorAll<HTMLElement>('img, picture, video').forEach((media) => {
      media.setAttribute('data-reveal-media', '')
    })
  }

  function observe() {
    observer?.disconnect()
    const sections = Array.from(document.querySelectorAll<HTMLElement>('[data-motion] main section'))
    if (!sections.length) return
    for (const section of sections) {
      if (!section.classList.contains('is-in')) prepare(section)
    }
    observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        entry.target.classList.add('is-in')
        observer?.unobserve(entry.target)
      }
    }, { threshold: 0.08, rootMargin: '0px 0px -4% 0px' })
    for (const section of sections) {
      if (!section.classList.contains('is-in')) observer.observe(section)
    }
  }

  nuxtApp.hook('page:finish', () => {
    window.requestAnimationFrame(observe)
  })
  observe()
})
