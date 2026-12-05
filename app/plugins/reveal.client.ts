/**
 * Lightweight viewport-entry reveal for `.reveal` elements.
 * - Fires immediately on intersection; honors `prefers-reduced-motion`.
 * - Cleans up animation classes once settled so hover transitions stay crisp.
 */
export default defineNuxtPlugin((nuxtApp) => {
  const SELECTOR = '.reveal:not(.reveal-visible):not(.revealed)'

  function revealNow(el: Element) {
    el.classList.add('reveal-visible')
    const done = () => {
      el.classList.remove('reveal-visible')
      el.classList.add('revealed')
    }
    el.addEventListener('animationend', done, { once: true })
    setTimeout(() => {
      if (el.classList.contains('reveal-visible')) done()
    }, 1200)
  }

  function scan(root: ParentNode = document) {
    if (typeof IntersectionObserver === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      root.querySelectorAll?.(SELECTOR).forEach((el) => {
        el.classList.add('revealed')
      })
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            io.unobserve(entry.target)
            revealNow(entry.target)
          }
        })
      },
      { threshold: 0.1, rootMargin: '0px 0px -6% 0px' },
    )
    root.querySelectorAll?.(SELECTOR).forEach((el) => { io.observe(el) })
  }

  let moTimer: ReturnType<typeof setTimeout> | null = null
  function armObserver() {
    if (typeof MutationObserver === 'undefined') return
    const mo = new MutationObserver(() => {
      if (moTimer) clearTimeout(moTimer)
      moTimer = setTimeout(() => scan(document), 120)
    })
    mo.observe(document.documentElement, { childList: true, subtree: true })
  }

  nuxtApp.hook('app:mounted', () => {
    scan(document)
    armObserver()
  })
  nuxtApp.hook('page:finish', () => {
    setTimeout(() => scan(document), 60)
  })
})
