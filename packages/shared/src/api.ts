/** Consistent response envelope used by every endpoint. */
export interface ApiSuccess<T> {
  data: T
}

export interface ApiErrorBody {
  error: {
    code: string
    message: string
    details?: unknown
  }
}

export interface Paginated<T> {
  items: T[]
  page: number
  pageSize: number
  total: number
  totalPages: number
}
