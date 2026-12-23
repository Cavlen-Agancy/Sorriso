import type { Prisma, Service } from '@prisma/client'
import type { z } from 'zod'
import type { serviceInputSchema, serviceUpdateSchema } from '@sorriso/shared'
import { prisma } from '../../lib/prisma.js'
import { conflict, notFound } from '../../http/errors.js'
import { slugify } from '../../lib/slug.js'

export interface ServiceDto {
  id: string
  slug: string
  nameAr: string
  nameEn: string
  descriptionAr: string | null
  descriptionEn: string | null
  durationMinutes: number
  price: number | null
  imageUrl: string | null
  isActive: boolean
  sortOrder: number
  createdAt: string
  updatedAt: string
}

export function toServiceDto(service: Service): ServiceDto {
  return {
    id: service.id,
    slug: service.slug,
    nameAr: service.nameAr,
    nameEn: service.nameEn,
    descriptionAr: service.descriptionAr,
    descriptionEn: service.descriptionEn,
    durationMinutes: service.durationMinutes,
    price: service.price === null ? null : Number(service.price),
    imageUrl: service.imageUrl,
    isActive: service.isActive,
    sortOrder: service.sortOrder,
    createdAt: service.createdAt.toISOString(),
    updatedAt: service.updatedAt.toISOString(),
  }
}

export async function listServices(options: { includeInactive?: boolean } = {}): Promise<ServiceDto[]> {
  const where: Prisma.ServiceWhereInput = { deletedAt: null }
  if (!options.includeInactive) where.isActive = true
  const rows = await prisma.service.findMany({ where, orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }] })
  return rows.map(toServiceDto)
}

export async function getService(id: string, options: { includeInactive?: boolean } = {}): Promise<ServiceDto> {
  const row = await prisma.service.findFirst({
    where: { id, deletedAt: null, ...(options.includeInactive ? {} : { isActive: true }) },
  })
  if (!row) throw notFound('Service not found')
  return toServiceDto(row)
}

/** Public service pages address a service by its slug, the dashboard by its id. */
export async function getServiceByRef(ref: string): Promise<ServiceDto> {
  const row = await prisma.service.findFirst({
    where: { deletedAt: null, isActive: true, OR: [{ slug: ref }, { id: ref }] },
  })
  if (!row) throw notFound('Service not found')
  return toServiceDto(row)
}

async function uniqueSlug(base: string, ignoreId?: string): Promise<string> {
  const root = slugify(base) || 'service'
  let candidate = root
  let counter = 2
  for (;;) {
    const existing = await prisma.service.findUnique({ where: { slug: candidate } })
    if (!existing || existing.id === ignoreId) return candidate
    candidate = `${root}-${counter}`
    counter += 1
  }
}

export async function createService(input: z.infer<typeof serviceInputSchema>): Promise<ServiceDto> {
  const slug = input.slug ? await uniqueSlug(input.slug) : await uniqueSlug(input.nameEn)
  const row = await prisma.service.create({
    data: {
      slug,
      nameAr: input.nameAr,
      nameEn: input.nameEn,
      descriptionAr: input.descriptionAr ?? null,
      descriptionEn: input.descriptionEn ?? null,
      durationMinutes: input.durationMinutes,
      price: input.price ?? null,
      imageUrl: input.imageUrl ?? null,
      isActive: input.isActive,
      sortOrder: input.sortOrder,
    },
  })
  return toServiceDto(row)
}

export async function updateService(id: string, input: z.infer<typeof serviceUpdateSchema>): Promise<ServiceDto> {
  const existing = await prisma.service.findFirst({ where: { id, deletedAt: null } })
  if (!existing) throw notFound('Service not found')
  const slug = input.slug && input.slug !== existing.slug ? await uniqueSlug(input.slug, id) : undefined
  const row = await prisma.service.update({
    where: { id },
    data: {
      slug,
      nameAr: input.nameAr,
      nameEn: input.nameEn,
      descriptionAr: input.descriptionAr,
      descriptionEn: input.descriptionEn,
      durationMinutes: input.durationMinutes,
      price: input.price,
      imageUrl: input.imageUrl,
      isActive: input.isActive,
      sortOrder: input.sortOrder,
    },
  })
  return toServiceDto(row)
}

export async function archiveService(id: string): Promise<ServiceDto> {
  const existing = await prisma.service.findFirst({ where: { id, deletedAt: null } })
  if (!existing) throw notFound('Service not found')
  const row = await prisma.service.update({ where: { id }, data: { isActive: false, deletedAt: new Date() } })
  return toServiceDto(row)
}

export async function countActiveServices(): Promise<number> {
  return prisma.service.count({ where: { isActive: true, deletedAt: null } })
}

export async function assertServiceBookable(id: string): Promise<Service> {
  const service = await prisma.service.findFirst({ where: { id, isActive: true, deletedAt: null } })
  if (!service) throw conflict('This service is not available for booking')
  return service
}
