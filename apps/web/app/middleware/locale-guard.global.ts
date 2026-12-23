/**
 * A saved language choice holds across navigation and shared links. English
 * lives under /en, so an unprefixed path would silently drop the reader back
 * into Arabic; when the cookie says English, the path is lifted to /en.
 */
export default defineNuxtRouteMiddleware((to) => {
  if (to.path.startsWith('/admin')) return
  if (to.path.startsWith('/en') || to.path === '/en') return
  const choice = useCookie<string | null>('sorriso-locale', { path: '/' })
  if (choice.value !== 'en') return
  return navigateTo(`/en${to.path === '/' ? '' : to.path}${to.fullPath.includes('?') ? `?${to.fullPath.split('?')[1]}` : ''}`, { redirectCode: 302 })
})
