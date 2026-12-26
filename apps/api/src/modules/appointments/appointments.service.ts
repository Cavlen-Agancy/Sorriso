import type { Appointment, AppointmentStatus, Patient, Prisma, Service } from '@prisma/client'
import type { z } from 'zod'
import type {
  appointmentCreateAdminSchema,
  appointmentListQuerySchema,
  appointmentStatusSchema,
  appointmentUpdateSchema,
  bookingCreateSchema,
} from '@sorriso/shared'
import { prisma } from '../../lib/prisma.js'
import { conflict, notFound, unprocessable } from '../../http/errors.js'
import { generateBookingReference } from '../../lib/reference.js'
import { addMinutes, toZonedDateString, zonedDayRange } from '../../lib/time.js'
import { assertServiceBookable } from '../services/services.service.js'
import { findOrCreatePatient } from '../patients/patients.service.js'
import { assertSlotIsBookable } from '../availability/availability.service.js'
import { writeAudit } from '../../lib/audit.js'
import { createNotification } from '../../lib/notifications.js'

export type AppointmentWithRelations = Appointment & {
  patient: Patient | null
  service: { id: string; nameAr: string; nameEn: string } | null
  createdBy: { id: string; fullName: string } | null
}

export interface AppointmentDto {
  id: string
  reference: string
  status: AppointmentStatus
  startsAt: string
  endsAt: string
  serviceId: string
  serviceNameAr: string
  serviceNameEn: string
  serviceDurationMinutes: number
  servicePrice: number | null
  patient: { id: string; fullName: string; phone: string; email: string | null }
  staffId: string | null
  internalNotes: string | null
  cancellationReason: string | null
  createdAt: string
  updatedAt: string
  createdBy: { id: string; fullName: string } | null
}

export function toAppointmentDto(a: AppointmentWithRelations): AppointmentDto {
  return {
    id: a.id,
    reference: a.reference,
    status: a.status,
    startsAt: a.startsAt.toISOString(),
    endsAt: a.endsAt.toISOString(),
    serviceId: a.serviceId,
    serviceNameAr: a.serviceNameAr,
    serviceNameEn: a.serviceNameEn,
    serviceDurationMinutes: a.serviceDurationMinutes,
    servicePrice: a.servicePrice === null ? null : Number(a.servicePrice),
    patient: {
      id: a.patient?.id ?? a.patientId,
      fullName: a.patient?.fullName ?? '',
      phone: a.patient?.phone ?? '',
      email: a.patient?.email ?? null,
    },
    staffId: a.staffId,
    internalNotes: a.internalNotes,
    cancellationReason: a.cancellationReason,
    createdAt: a.createdAt.toISOString(),
    updatedAt: a.updatedAt.toISOString(),
    createdBy: a.createdBy ?? null,
  }
}

const withRelations = {
  patient: true,
  service: { select: { id: true, nameAr: true, nameEn: true } },
  createdBy: { select: { id: true, fullName: true } },
} satisfies Prisma.AppointmentInclude

/* ------------------------------ public booking ---------------------------- */

export interface PublicBookingResult {
  reference: string
  status: AppointmentStatus
  startsAt: string
  endsAt: string
  serviceNameAr: string
  serviceNameEn: string
  durationMinutes: number
}

export async function createPublicBooking(
  input: z.infer<typeof bookingCreateSchema>,
  meta: { ip?: string; userAgent?: string } = {},
): Promise<PublicBookingResult> {
  const service = await assertServiceBookable(input.serviceId)
  const startsAt = new Date(input.startsAt)
  const endsAt = addMinutes(startsAt, service.durationMinutes)

  await assertSlotIsBookable({ serviceId: service.id, startsAt, endsAt })

  const patient = await findOrCreatePatient({
    fullName: input.fullName,
    phone: input.phone,
    email: input.email || null,
  })

  let appointment: Appointment | null = null
  for (let attempt = 0; attempt < 5 && !appointment; attempt += 1) {
    const reference = generateBookingReference()
    try {
      appointment = await prisma.$transaction(async (tx) => {
        const row = await tx.appointment.create({
          data: {
            reference,
            patientId: patient.id,
            serviceId: service.id,
            startsAt,
            endsAt,
            status: 'PENDING',
            serviceNameAr: service.nameAr,
            serviceNameEn: service.nameEn,
            serviceDurationMinutes: service.durationMinutes,
            servicePrice: service.price,
          },
        })
        await tx.appointmentHistory.create({
          data: {
            appointmentId: row.id,
            action: 'CREATED',
            next: { status: row.status, startsAt: row.startsAt.toISOString(), serviceId: row.serviceId },
            reason: 'Public booking request',
          },
        })
        await createNotification(tx, {
          type: 'BOOKING_NEW',
          title: 'New booking request',
          // The body carries the facts, not a sentence: the dashboard renders it
          // in the language the reader chose.
          body: JSON.stringify({
            kind: 'booking',
            patient: patient.fullName,
            serviceAr: service.nameAr,
            serviceEn: service.nameEn,
            startsAt: row.startsAt.toISOString(),
            reference: row.reference,
          }),
          entityType: 'Appointment',
          entityId: row.id,
        })
        return row
      })
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      if (message.includes('appointment_no_overlap') || message.includes('23P01')) {
        throw conflict('This time slot has just been taken. Please pick another one.', { code: 'SLOT_TAKEN' })
      }
      if (error instanceof Error && error.message.includes('Unique constraint') && message.includes('reference')) {
        continue // reference collision: retry with a new one
      }
      throw error
    }
  }

  if (!appointment) throw conflict('Could not create the booking, please try again')

  await writeAudit(prisma, {
    action: 'APPOINTMENT_CREATED',
    entityType: 'Appointment',
    entityId: appointment.id,
    next: { reference: appointment.reference, status: appointment.status, source: 'public' },
    ip: meta.ip,
    userAgent: meta.userAgent,
  })

  return {
    reference: appointment.reference,
    status: appointment.status,
    startsAt: appointment.startsAt.toISOString(),
    endsAt: appointment.endsAt.toISOString(),
    serviceNameAr: appointment.serviceNameAr,
    serviceNameEn: appointment.serviceNameEn,
    durationMinutes: appointment.serviceDurationMinutes,
  }
}

/* --------------------------------- admin --------------------------------- */

export async function listAppointments(query: z.infer<typeof appointmentListQuerySchema>) {
  const where: Prisma.AppointmentWhereInput = {}

  if (query.status) where.status = query.status
  if (query.serviceId) where.serviceId = query.serviceId

  if (query.from || query.to) {
    const from = query.from ? zonedDayRange(query.from).start : undefined
    const to = query.to ? zonedDayRange(query.to).end : undefined
    where.startsAt = { ...(from ? { gte: from } : {}), ...(to ? { lt: to } : {}) }
  }

  if (query.q) {
    const term = query.q.trim()
    const digits = term.replace(/[^\d]/g, '')
    // A booking reference is looked up on its own: stripping the digits out of
    // "SR-ABC123" would otherwise match half the phone numbers in the clinic.
    const looksLikeReference = /^sr-/i.test(term)
    where.OR = looksLikeReference
      ? [{ reference: { contains: term, mode: 'insensitive' } }]
      : [
          { reference: { contains: term, mode: 'insensitive' } },
          { patient: { fullName: { contains: term, mode: 'insensitive' } } },
          { patient: { phone: { contains: term } } },
          ...(digits.length >= 4 ? [{ patient: { phoneNormalized: { contains: digits } } }] : []),
        ]
  }

  const orderBy: Prisma.AppointmentOrderByWithRelationInput =
    query.sort === 'startsAt'
      ? { startsAt: 'asc' }
      : query.sort === 'createdAt'
        ? { createdAt: 'asc' }
        : query.sort === '-createdAt'
          ? { createdAt: 'desc' }
          : { startsAt: 'desc' }

  const [rows, total] = await Promise.all([
    prisma.appointment.findMany({
      where,
      orderBy,
      include: withRelations,
      skip: (query.page - 1) * query.pageSize,
      take: query.pageSize,
    }),
    prisma.appointment.count({ where }),
  ])

  return { items: rows.map(toAppointmentDto), total }
}

export async function getAppointment(id: string) {
  const row = await prisma.appointment.findUnique({ where: { id }, include: withRelations })
  if (!row) throw notFound('Appointment not found')
  const history = await prisma.appointmentHistory.findMany({
    where: { appointmentId: id },
    orderBy: { createdAt: 'desc' },
    include: { changedBy: { select: { id: true, fullName: true } } },
  })
  return {
    ...toAppointmentDto(row),
    history: history.map((h) => ({
      id: h.id,
      action: h.action,
      previous: h.previous,
      next: h.next,
      reason: h.reason,
      createdAt: h.createdAt.toISOString(),
      changedBy: h.changedBy,
    })),
  }
}

const ALLOWED_TRANSITIONS: Record<AppointmentStatus, AppointmentStatus[]> = {
  PENDING: ['CONFIRMED', 'REJECTED', 'CANCELLED'],
  CONFIRMED: ['COMPLETED', 'NO_SHOW', 'CANCELLED'],
  REJECTED: ['CONFIRMED'],
  CANCELLED: ['CONFIRMED'],
  COMPLETED: [],
  NO_SHOW: ['CONFIRMED'],
}

export async function createAdminAppointment(
  input: z.infer<typeof appointmentCreateAdminSchema>,
  actor: { id: string; ip?: string; userAgent?: string },
) {
  const service = await assertServiceBookable(input.serviceId)
  const startsAt = new Date(input.startsAt)
  const endsAt = addMinutes(startsAt, service.durationMinutes)

  const patient = input.patientId
    ? await prisma.patient.findUnique({ where: { id: input.patientId } })
    : await findOrCreatePatient({
        fullName: input.patient?.fullName ?? '',
        phone: input.patient?.phone ?? '',
        email: input.patient?.email ?? null,
      })
  if (!patient) throw notFound('Patient not found')

  if (input.status === 'PENDING' || input.status === 'CONFIRMED') {
    await assertSlotIsBookable({ serviceId: service.id, startsAt, endsAt })
  }

  const row = await prisma.$transaction(async (tx) => {
    const created = await tx.appointment.create({
      data: {
        reference: generateBookingReference(),
        patientId: patient.id,
        serviceId: service.id,
        startsAt,
        endsAt,
        status: input.status,
        serviceNameAr: service.nameAr,
        serviceNameEn: service.nameEn,
        serviceDurationMinutes: service.durationMinutes,
        servicePrice: service.price,
        internalNotes: input.internalNotes ?? null,
        createdById: actor.id,
      },
      include: withRelations,
    })
    await tx.appointmentHistory.create({
      data: {
        appointmentId: created.id,
        changedById: actor.id,
        action: 'CREATED',
        next: { status: created.status, startsAt: created.startsAt.toISOString(), serviceId: created.serviceId },
        reason: 'Created by staff',
      },
    })
    return created
  })

  await writeAudit(prisma, {
    userId: actor.id,
    action: 'APPOINTMENT_CREATED',
    entityType: 'Appointment',
    entityId: row.id,
    next: { reference: row.reference, status: row.status },
    ip: actor.ip,
    userAgent: actor.userAgent,
  })

  return toAppointmentDto(row)
}

export async function updateAppointment(
  id: string,
  input: z.infer<typeof appointmentUpdateSchema>,
  actor: { id: string; ip?: string; userAgent?: string },
) {
  const existing = await prisma.appointment.findUnique({ where: { id }, include: { service: true, patient: true } })
  if (!existing) throw notFound('Appointment not found')

  const previous = {
    startsAt: existing.startsAt.toISOString(),
    endsAt: existing.endsAt.toISOString(),
    serviceId: existing.serviceId,
    serviceNameAr: existing.serviceNameAr,
    serviceDurationMinutes: existing.serviceDurationMinutes,
    internalNotes: existing.internalNotes,
    staffId: existing.staffId,
  }

  let startsAt = existing.startsAt
  let service = existing.service
  let endsAt = existing.endsAt

  if (input.serviceId && input.serviceId !== existing.serviceId) {
    const nextService = await assertServiceBookable(input.serviceId)
    service = nextService
    endsAt = addMinutes(startsAt, nextService.durationMinutes)
  }
  if (input.startsAt) {
    startsAt = new Date(input.startsAt)
    endsAt = addMinutes(startsAt, service.durationMinutes)
  }

  const timeChanged = startsAt.getTime() !== existing.startsAt.getTime()
  const serviceChanged = service.id !== existing.serviceId

  if ((timeChanged || serviceChanged) && (existing.status === 'PENDING' || existing.status === 'CONFIRMED')) {
    await assertSlotIsBookable({
      serviceId: service.id,
      startsAt,
      endsAt,
      excludeAppointmentId: id,
    })
  }

  const row = await prisma.$transaction(async (tx) => {
    const updated = await tx.appointment.update({
      where: { id },
      data: {
        startsAt,
        endsAt,
        serviceId: service.id,
        staffId: input.staffId === undefined ? undefined : input.staffId,
        internalNotes: input.internalNotes === undefined ? undefined : input.internalNotes,
        ...(serviceChanged
          ? {
              serviceNameAr: service.nameAr,
              serviceNameEn: service.nameEn,
              serviceDurationMinutes: service.durationMinutes,
              servicePrice: service.price,
            }
          : {}),
      },
      include: withRelations,
    })

    const next = {
      startsAt: updated.startsAt.toISOString(),
      endsAt: updated.endsAt.toISOString(),
      serviceId: updated.serviceId,
      serviceNameAr: updated.serviceNameAr,
      serviceDurationMinutes: updated.serviceDurationMinutes,
      internalNotes: updated.internalNotes,
      staffId: updated.staffId,
    }

    if (JSON.stringify(previous) !== JSON.stringify(next)) {
      await tx.appointmentHistory.create({
        data: {
          appointmentId: id,
          changedById: actor.id,
          action: serviceChanged ? 'SERVICE_CHANGED' : timeChanged ? 'RESCHEDULED' : 'UPDATED',
          previous,
          next,
          reason: input.reason ?? null,
        },
      })
      await createNotification(tx, {
        type: 'APPOINTMENT_UPDATED',
        title: 'Appointment updated',
        body: JSON.stringify({
          kind: 'updated',
          patient: updated.patient?.fullName ?? null,
          reference: updated.reference,
          startsAt: updated.startsAt.toISOString(),
        }),
        entityType: 'Appointment',
        entityId: updated.id,
      })
    }

    return updated
  })

  await writeAudit(prisma, {
    userId: actor.id,
    action: serviceChanged ? 'APPOINTMENT_SERVICE_CHANGED' : timeChanged ? 'APPOINTMENT_RESCHEDULED' : 'APPOINTMENT_UPDATED',
    entityType: 'Appointment',
    entityId: id,
    previous,
    next: {
      startsAt: row.startsAt.toISOString(),
      endsAt: row.endsAt.toISOString(),
      serviceId: row.serviceId,
      internalNotes: row.internalNotes,
    },
    ip: actor.ip,
    userAgent: actor.userAgent,
  })

  return toAppointmentDto(row)
}

export async function changeAppointmentStatus(
  id: string,
  input: z.infer<typeof appointmentStatusSchema>,
  actor: { id: string; ip?: string; userAgent?: string },
) {
  const existing = await prisma.appointment.findUnique({ where: { id }, include: withRelations })
  if (!existing) throw notFound('Appointment not found')

  if (existing.status === input.status) return toAppointmentDto(existing)

  const allowed = ALLOWED_TRANSITIONS[existing.status]
  if (!allowed.includes(input.status)) {
    throw unprocessable(`Cannot change status from ${existing.status} to ${input.status}`)
  }

  if (input.status === 'CONFIRMED') {
    await assertSlotIsBookable({
      serviceId: existing.serviceId,
      startsAt: existing.startsAt,
      endsAt: existing.endsAt,
      excludeAppointmentId: id,
    })
  }

  const row = await prisma.$transaction(async (tx) => {
    const updated = await tx.appointment.update({
      where: { id },
      data: {
        status: input.status,
        cancellationReason: input.status === 'CANCELLED' || input.status === 'REJECTED' ? input.reason ?? null : undefined,
      },
      include: withRelations,
    })
    await tx.appointmentHistory.create({
      data: {
        appointmentId: id,
        changedById: actor.id,
        action: `STATUS_${input.status}`,
        previous: { status: existing.status },
        next: { status: input.status },
        reason: input.reason ?? null,
      },
    })
    await createNotification(tx, {
      type: 'APPOINTMENT_STATUS',
      title: `Appointment ${input.status.toLowerCase()}`,
      body: JSON.stringify({
        kind: 'status',
        status: input.status,
        patient: updated.patient?.fullName ?? null,
        reference: updated.reference,
        startsAt: updated.startsAt.toISOString(),
      }),
      entityType: 'Appointment',
      entityId: updated.id,
    })
    return updated
  })

  await writeAudit(prisma, {
    userId: actor.id,
    action: `APPOINTMENT_${input.status}`,
    entityType: 'Appointment',
    entityId: id,
    previous: { status: existing.status },
    next: { status: input.status },
    ip: actor.ip,
    userAgent: actor.userAgent,
  })

  return toAppointmentDto(row)
}

export async function getCalendar(fromDate: string, toDate: string) {
  const from = zonedDayRange(fromDate).start
  const to = zonedDayRange(toDate).end
  const rows = await prisma.appointment.findMany({
    where: { startsAt: { gte: from, lt: to } },
    orderBy: { startsAt: 'asc' },
    include: withRelations,
  })
  return rows.map(toAppointmentDto)
}

export async function countByStatus(dateFrom?: Date, dateTo?: Date) {
  const where: Prisma.AppointmentWhereInput =
    dateFrom && dateTo ? { startsAt: { gte: dateFrom, lt: dateTo } } : {}
  const grouped = await prisma.appointment.groupBy({ by: ['status'], where, _count: { _all: true } })
  return grouped.reduce<Record<string, number>>((acc, row) => {
    acc[row.status] = row._count._all
    return acc
  }, {})
}

export { toZonedDateString }
