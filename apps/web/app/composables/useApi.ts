/**
 * Thin client for the Express API. Nuxt proxies /api/v1 to the API process, so
 * cookies stay same-origin and no CORS handling is needed in the browser.
 */
export class ApiError extends Error {
  status: number
  code: string
  details?: unknown

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message)
    this.status = status
    this.code = code
    this.details = details
  }
}

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE'
  body?: unknown
  query?: Record<string, unknown>
  headers?: Record<string, string>
}

export function useApi() {
  const config = useRuntimeConfig()
  const base = config.public.apiBase as string

  async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
    try {
      const response = await $fetch<{ data: T }>(`${base}${path}`, {
        method: options.method ?? 'GET',
        body: options.body as Record<string, unknown> | undefined,
        query: options.query,
        headers: options.headers,
        credentials: 'include',
      })
      return response?.data as T
    } catch (error) {
      const err = error as { status?: number; data?: { error?: { code?: string; message?: string; details?: unknown } } }
      const status = err.status ?? 500
      const payload = err.data?.error
      throw new ApiError(status, payload?.code ?? 'ERROR', payload?.message ?? 'Request failed', payload?.details)
    }
  }

  return {
    get: <T>(path: string, query?: Record<string, unknown>) => request<T>(path, { query }),
    post: <T>(path: string, body?: unknown) => request<T>(path, { method: 'POST', body }),
    patch: <T>(path: string, body?: unknown) => request<T>(path, { method: 'PATCH', body }),
    put: <T>(path: string, body?: unknown) => request<T>(path, { method: 'PUT', body }),
    del: <T>(path: string) => request<T>(path, { method: 'DELETE' }),
  }
}

/** SSR-safe wrapper: fetches on the server with the incoming cookie header. */
export function useApiFetch<T>(path: string, query?: Record<string, unknown>) {
  const config = useRuntimeConfig()
  const base = config.public.apiBase as string
  const headers = import.meta.server ? useRequestHeaders(['cookie']) : undefined
  return useFetch<{ data: T }>(`${base}${path}`, {
    query,
    headers,
    credentials: 'include',
    key: `${path}?${JSON.stringify(query ?? {})}`,
    transform: (response: { data: T }) => response.data,
  })
}
