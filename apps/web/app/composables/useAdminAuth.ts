export interface AdminUser {
  id: string
  email: string
  fullName: string
  roleName: string
  permissions: string[]
}

export function useAdminAuth() {
  const api = useApi()
  const user = useState<AdminUser | null>('admin-user', () => null)
  const loading = useState<boolean>('admin-user-loading', () => false)

  async function ensureSession(force = false): Promise<AdminUser | null> {
    if (user.value && !force) return user.value
    loading.value = true
    try {
      const result = await api.get<{ user: AdminUser }>('/auth/me')
      user.value = result.user
      return user.value
    } catch {
      user.value = null
      await navigateTo('/admin/login')
      return null
    } finally {
      loading.value = false
    }
  }

  async function login(email: string, password: string): Promise<void> {
    const result = await api.post<{ user: AdminUser }>('/auth/login', { email, password })
    user.value = result.user
  }

  async function logout(): Promise<void> {
    try {
      await api.post('/auth/logout')
    } finally {
      user.value = null
      await navigateTo('/admin/login')
    }
  }

  function can(permission: string): boolean {
    return Boolean(user.value?.permissions.includes(permission))
  }

  return { user, loading, ensureSession, login, logout, can }
}
