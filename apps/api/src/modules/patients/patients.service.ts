import type { Patient, Prisma } from '@prisma/client'
import type { z } from 'zod'
import type { patientUpdateSchema } from '@sorriso/shared'
import { prisma } from '../../lib/prisma.js'
import { normalizePhone } from '../../lib/phone.js'
import { notFound } from '../../http/errors.js'

export interface PatientDto {
  id: string
  fullName: string
  phone: string
  email: string | null
  notes: string | null
  createdAt: string
  updatedAt: string
  appointmentCount?: number
}

export function toPatientDto(patient: Patient): PatientDto {
  return {
    id: patient.id,
    fullName: patient.fullName,
    phone: patient.phone,
    email: patient.email,
    notes: patient.notes,
    createdAt: patient.createdAt.toISOString(),
    updatedAt: patient.updatedAt.toISOString(),
  }
}

export async function listPatients(query: { q?: string; page: number; pageSize: number }) {
  const where: Prisma.PatientWhereInput = query.q
    ? {
        OR: [
          { fullName: { contains: query.q, mode: 'insensitive' } },
          { phone: { contains: query.q } },
          { phoneNormalized: { contains: normalizePhone(query.q) } },
        ],
      }
    : {}

  const [rows, total] = await Promise.all([
    prisma.patient.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (query.page - 1) * query.pageSize,
      take: query.pageSize,
      include: { _count: { select: { appointments: true } } },
    }),
    prisma.patient.count({ where }),
  ])

  return { items: rows.map((row) => ({ ...toPatientDto(row), appointmentCount: row._count.appointments })), total }
}

export async function getPatient(id: string): Promise<PatientDto> {
  const row = await prisma.patient.findUnique({ where: { id } })
  if (!row) throw notFound('Patient not found')
  return toPatientDto(row)
}

export async function updatePatient(id: string, input: z.infer<typeof patientUpdateSchema>): Promise<PatientDto> {
  const existing = await prisma.patient.findUnique({ where: { id } })
  if (!existing) throw notFound('Patient not found')
  const row = await prisma.patient.update({
    where: { id },
    data: {
      fullName: input.fullName,
      phone: input.phone,
      phoneNormalized: input.phone ? normalizePhone(input.phone) : undefined,
      email: input.email === '' ? null : input.email,
      notes: input.notes,
    },
  })
  return toPatientDto(row)
}

/** Patients are de-duplicated by normalised phone so a returning patient keeps one record. */
export async function findOrCreatePatient(input: {
  fullName: string
  phone: string
  email?: string | null
}): Promise<Patient> {
  const phoneNormalized = normalizePhone(input.phone)
  const existing = await prisma.patient.findFirst({ where: { phoneNormalized } })
  if (existing) {
    const updates: Prisma.PatientUpdateInput = {}
    if (input.email && !existing.email) updates.email = input.email
    if (Object.keys(updates).length === 0) return existing
    return prisma.patient.update({ where: { id: existing.id }, data: updates })
  }
  return prisma.patient.create({
    data: { fullName: input.fullName, phone: input.phone, phoneNormalized, email: input.email ?? null },
  })
}

export async function getPatientHistory(patientId: string) {
  const appointments = await prisma.appointment.findMany({
    where: { patientId },
    orderBy: { startsAt: 'desc' },
    include: { service: { select: { id: true, nameAr: true, nameEn: true } } },
  })
  return appointments.map((a) => ({
    id: a.id,
    reference: a.reference,
    startsAt: a.startsAt.toISOString(),
    endsAt: a.endsAt.toISOString(),
    status: a.status,
    serviceNameAr: a.serviceNameAr,
    serviceNameEn: a.serviceNameEn,
    serviceDurationMinutes: a.serviceDurationMinutes,
  }))
}
