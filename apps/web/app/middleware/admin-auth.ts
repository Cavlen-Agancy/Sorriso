/**
 * Guards every admin page. Runs in the Nuxt context, so it can await the
 * session check and redirect safely. During SSR the incoming cookie header is
 * forwarded to the API, otherwise the check would always fail on first load.
 */
export default defineNuxtRouteMiddleware(async () => {
  const { user } = useAdminAuth()
  if (user.value) return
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
})
