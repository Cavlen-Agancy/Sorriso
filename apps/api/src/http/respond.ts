import type { Response } from 'express'
import type { Paginated } from '@sorriso/shared'

export function ok<T>(res: Response, data: T, status = 200): Response {
  return res.status(status).json({ data })
}

export function created<T>(res: Response, data: T): Response {
  return res.status(201).json({ data })
}

export function noContent(res: Response): Response {
  return res.status(204).end()
}

export function paginated<T>(res: Response, items: T[], page: number, pageSize: number, total: number): Response {
  const body: Paginated<T> = { items, page, pageSize, total, totalPages: Math.max(1, Math.ceil(total / pageSize)) }
  return res.status(200).json({ data: body })
}
