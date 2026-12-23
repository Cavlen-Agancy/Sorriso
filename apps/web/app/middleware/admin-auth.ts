/**
 * Guards every admin page. Runs in the Nuxt context, so it can await the
 * session check and redirect safely. During SSR the incoming cookie header is
 * forwarded to the API, otherwise the check would always fail on first load.
 */
export default defineNuxtRouteMiddleware(async (to) => {
  const { user } = useAdminAuth()
  if (!user.value) {
    const headers = import.meta.server ? useRequestHeaders(['cookie']) : undefined
    try {
      const response = await $fetch<{ data: { user: NonNullable<typeof user.value> } }>('/api/v1/auth/me', {
        credentials: 'include',
        headers,
      })
      user.value = response.data.user
    } catch {
      return navigateTo('/admin/login')
    }
  }

  // A page can name the permission it needs. Without it the URL is refused here
  // as well as hidden from the sidebar, and the API refuses the data regardless.
  const needed = to.meta.perm as string | undefined
  if (needed && !(user.value?.permissions ?? []).includes(needed) && to.path !== '/admin') {
    return navigateTo('/admin')
  }
})
