/**
 * Guards every admin page. Runs in the Nuxt context, so it can await the
 * session check and redirect safely.
 */
export default defineNuxtRouteMiddleware(async () => {
  const { user } = useAdminAuth()
  if (user.value) return
  try {
    const response = await $fetch<{ data: { user: NonNullable<typeof user.value> } }>('/api/v1/auth/me', {
      credentials: 'include',
    })
    user.value = response.data.user
  } catch {
    return navigateTo('/admin/login')
  }
})
