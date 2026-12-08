/**
 * Lightweight scroll reveal for the public pages.
 * Uses IntersectionObserver + the Web Animations API, so nothing is hidden by
 * CSS: if JS never runs (or motion is reduced) the content is simply visible.
 */
export function useScrollReveal(scope: Ref<HTMLElement | null>) {
  let observer: IntersectionObserver | null = null

  function reveal(section: HTMLElement) {
    section.animate(
      [
        { opacity: 0, transform: 'translateY(16px)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 480, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'none' },
    )

    const cards = Array.from(
      section.querySelectorAll<HTMLElement>('article, [data-reveal-card]'),
    ).slice(0, 12)

    cards.forEach((card, index) => {
      card.animate(
        [
          { opacity: 0, transform: 'translateY(14px)' },
          { opacity: 1, transform: 'none' },
        ],
        {
          duration: 420,
          delay: Math.min(index * 60, 300),
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          fill: 'none',
        },
      )
    })
  }

  onMounted(() => {
    if (!import.meta.client || !scope.value) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (typeof IntersectionObserver === 'undefined') return

    // The first section is above the fold; it animates in on load instead.
    const sections = Array.from(scope.value.querySelectorAll<HTMLElement>('main section')).slice(1)

    observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return
        reveal(entry.target as HTMLElement)
        observer?.unobserve(entry.target)
      })
    }, { threshold: 0.1, rootMargin: '0px 0px -6% 0px' })

    sections.forEach(section => observer?.observe(section))
  })

  onBeforeUnmount(() => observer?.disconnect())
}
