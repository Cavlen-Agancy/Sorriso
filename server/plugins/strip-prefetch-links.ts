// Nuxt emits a <link rel="prefetch"> hint for every lazy route chunk. This
// deployment is served over HTTP/1.1 (6 connections per host), so those hints
// compete with the chunks the first page actually needs. NuxtLink still
// prefetches a route on hover/focus, and modulepreload hints are untouched.
//
// The hook receives the rendered head as string chunks, so only the prefetch
// link tags are removed from each chunk — never a whole chunk.
export default defineNitroPlugin((nitroApp) => {
  nitroApp.hooks.hook('render:html', (html) => {
    const head = (html as { head?: unknown }).head
    if (!Array.isArray(head)) return
    const cleaned = head.map((chunk) => {
      if (typeof chunk !== 'string') return chunk
      return chunk.replace(/<link\b[^>]*\brel="prefetch"[^>]*>/g, '')
    })
    ;(html as { head: unknown[] }).head = cleaned
  })
})
