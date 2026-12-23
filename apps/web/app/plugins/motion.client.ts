/**
 * Public-site scroll motion. The dashboard never gets it: the CSS is scoped to
 * [data-motion], which only the public layout sets.
 *
 * Nothing is hidden by CSS alone. An inline script in the public layout adds
 * `motion-ready` before first paint, and a 3.5s CSS fallback shows every
 * section even if this observer never runs. Reduced motion removes the class
 * entirely.
 */
export default defineNuxtPlugin((nuxtApp) => {
  if (typeof window === 'undefined') return

  const root = document.documentElement
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || typeof IntersectionObserver === 'undefined') {
    root.classList.remove('motion-ready')
    return
  }

  let observer: IntersectionObserver | null = null

  function observe() {
    observer?.disconnect()
    const sections = Array.from(document.querySelectorAll<HTMLElement>('[data-motion] main section'))
    if (!sections.length) return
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
