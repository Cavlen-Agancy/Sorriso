// Shared header data for the admin shell.
//
// Two levels, on purpose:
//
//  - `counts` is the badge number only (one tiny request). It loads once per
//    session so the bells can show their badge without pulling the lists.
//  - `data` holds the rows. It loads when the user opens a bell, not on every
//    page load, so an admin page load no longer waits behind three list
//    requests. Results are cached in useState across route navigations.
export const useAdminHeader = () => {
  const data = useState('admin-header', () => null as
    | { notifs: any; activity: any; inbox: any }
    | null)
  const started = useState('admin-header-started', () => false)
  const counts = useState('admin-header-counts', () => null as
    | { notifications: number }
    | null)

  const loadCounts = async () => {
    if (counts.value) return
    try {
      counts.value = await $fetch<{ notifications: number }>('/api/admin/header-counts')
    }
    catch (err) {
      console.warn('[admin-header] Failed to load header counts:', err)
    }
  }

  const load = async () => {
    if (started.value || data.value) return
    started.value = true
    try {
      const [notifs, activity, inbox] = await Promise.all([
        $fetch('/api/admin/notifications', { params: { page: 1, limit: 7 } }),
        $fetch('/api/admin/activity', { params: { page: 1, limit: 7 } }),
        $fetch('/api/admin/inbox', { params: { page: 1, limit: 1 } }),
      ])
      data.value = { notifs, activity, inbox }
      // Keep the badge in step with the rows we just read.
      const unread = (notifs as any)?.unreadCount
      if (typeof unread === 'number') counts.value = { notifications: unread }
    }
    catch (err) {
      console.warn('[admin-header] Failed to load header data:', err)
    }
    finally {
      started.value = false
    }
  }

  const invalidate = () => {
    data.value = null
    started.value = false
  }

  // Only the badge is loaded up front; the lists wait for the user to open a
  // bell. Guarded by `counts` so several bells share one request.
  if (import.meta.client) {
    loadCounts()
  }

  return { data, counts, load, loadCounts, invalidate }
}
