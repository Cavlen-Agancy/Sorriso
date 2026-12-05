// Nuxt emits a <link rel="prefetch"> for every lazy route chunk in the SSR
// head. On this deployment the site is served over HTTP/1.1 (6 connections),
// so those hints compete with the chunks the first page actually needs and
// delay first paint. Route chunks are still prefetched on hover/focus by
// NuxtLink, and Nuxt still emits the modulepreload hints for the current page.
export default defineNitroPlugin((nitroApp) => {
  nitroApp.hooks.hook('render:html', (html) => {
    const head = (html as { head?: string[] }).head
    if (Array.isArray(head)) {
      ;(html as { head: string[] }).head = head.filter(tag => !tag.includes('rel="prefetch"'))
    }
  })
})
