import { Router } from 'express'
import type { Prisma } from '@prisma/client'
import {
  breakPeriodInputSchema,
  closedPeriodInputSchema,
  holidayInputSchema,
  settingsInputSchema,
  workingHoursInputSchema,
} from '@sorriso/shared'
import { asyncHandler } from '../../http/async-handler.js'
import { created, noContent, ok } from '../../http/respond.js'
import { parseInput } from '../../http/validate.js'
import { requirePermission } from '../../middleware/auth.js'
import { prisma } from '../../lib/prisma.js'
import { writeAudit } from '../../lib/audit.js'
import { getClinicSettings, saveClinicSettings } from './availability.service.js'
import { notFound } from '../../http/errors.js'

export const availabilityRouter = Router()

availabilityRouter.get(
  '/working-hours',
  requirePermission('VIEW_APPOINTMENTS'),
  asyncHandler(async (_req, res) => {
    const rows = await prisma.workingHours.findMany({ orderBy: { dayOfWeek: 'asc' } })
    return ok(res, { workingHours: rows })
  }),
)

availabilityRouter.put(
  '/working-hours',
  requirePermission('MANAGE_WORKING_HOURS'),
  asyncHandler(async (req, res) => {
    const input = parseInput(workingHoursInputSchema, req.body)
    const row = await prisma.workingHours.upsert({
      where: { dayOfWeek: input.dayOfWeek },
      create: input,
      update: { isOpen: input.isOpen, openTime: input.openTime, closeTime: input.closeTime },
    })
    await writeAudit(prisma, {
      userId: req.user!.id,
      action: 'WORKING_HOURS_UPDATED',
      entityType: 'WorkingHours',
      entityId: row.id,
      next: { dayOfWeek: row.dayOfWeek, isOpen: row.isOpen, openTime: row.openTime, closeTime: row.closeTime },
      ip: req.ip,
    })
    return ok(res, { workingHours: row })
  }),
)

availabilityRouter.get(
  '/breaks',
  requirePermission('VIEW_APPOINTMENTS'),
  asyncHandler(async (_req, res) => ok(res, { breaks: await prisma.breakPeriod.findMany({ orderBy: [{ dayOfWeek: 'asc' }, { startTime: 'asc' }] }) })),
)

availabilityRouter.post(
  '/breaks',
  requirePermission('MANAGE_WORKING_HOURS'),
  asyncHandler(async (req, res) => {
    const input = parseInput(breakPeriodInputSchema, req.body)
    const row = await prisma.breakPeriod.create({ data: input })
    await writeAudit(prisma, {
      userId: req.user!.id,
      action: 'BREAK_CREATED',
      entityType: 'BreakPeriod',
      entityId: row.id,
      next: { dayOfWeek: row.dayOfWeek, startTime: row.startTime, endTime: row.endTime },
      ip: req.ip,
    })
    return created(res, { break: row })
  }),
)

availabilityRouter.delete(
  '/breaks/:id',
  requirePermission('MANAGE_WORKING_HOURS'),
  asyncHandler(async (req, res) => {
    const id = String(req.params.id)
    const existing = await prisma.breakPeriod.findUnique({ where: { id } })
    if (!existing) throw notFound('Break not found')
    await prisma.breakPeriod.delete({ where: { id } })
    await writeAudit(prisma, {
      userId: req.user!.id,
      action: 'BREAK_DELETED',
      entityType: 'BreakPeriod',
      entityId: id,
      previous: { dayOfWeek: existing.dayOfWeek, startTime: existing.startTime, endTime: existing.endTime },
      ip: req.ip,
    })
    return noContent(res)
  }),
)

availabilityRouter.get(
  '/holidays',
  requirePermission('VIEW_APPOINTMENTS'),
  asyncHandler(async (_req, res) => ok(res, { holidays: await prisma.holiday.findMany({ orderBy: { date: 'asc' } }) })),
)

availabilityRouter.post(
  '/holidays',
  requirePermission('MANAGE_WORKING_HOURS'),
  asyncHandler(async (req, res) => {
    const input = parseInput(holidayInputSchema, req.body)
    const row = await prisma.holiday.create({
      data: { date: new Date(`${input.date}T00:00:00.000Z`), nameAr: input.nameAr, nameEn: input.nameEn },
    })
    await writeAudit(prisma, {
      userId: req.user!.id,
      action: 'HOLIDAY_CREATED',
      entityType: 'Holiday',
      entityId: row.id,
      next: { date: input.date },
      ip: req.ip,
    })
    return created(res, { holiday: row })
  }),
)

availabilityRouter.delete(
  '/holidays/:id',
  requirePermission('MANAGE_WORKING_HOURS'),
  asyncHandler(async (req, res) => {
    const id = String(req.params.id)
    const existing = await prisma.holiday.findUnique({ where: { id } })
    if (!existing) throw notFound('Holiday not found')
    await prisma.holiday.delete({ where: { id } })
    await writeAudit(prisma, {
      userId: req.user!.id,
      action: 'HOLIDAY_DELETED',
      entityType: 'Holiday',
      entityId: id,
      previous: { date: existing.date.toISOString().slice(0, 10) },
      ip: req.ip,
    })
    return noContent(res)
  }),
)

availabilityRouter.get(
  '/closed-periods',
  requirePermission('VIEW_APPOINTMENTS'),
  asyncHandler(async (_req, res) => ok(res, { closedPeriods: await prisma.closedPeriod.findMany({ orderBy: { startsAt: 'asc' } }) })),
)

availabilityRouter.post(
  '/closed-periods',
  requirePermission('MANAGE_WORKING_HOURS'),
  asyncHandler(async (req, res) => {
    const input = parseInput(closedPeriodInputSchema, req.body)
    const row = await prisma.closedPeriod.create({
      data: { startsAt: new Date(input.startsAt), endsAt: new Date(input.endsAt), reason: input.reason ?? null },
    })
    await writeAudit(prisma, {
      userId: req.user!.id,
      action: 'CLOSED_PERIOD_CREATED',
      entityType: 'ClosedPeriod',
      entityId: row.id,
      next: { startsAt: input.startsAt, endsAt: input.endsAt },
      ip: req.ip,
    })
    return created(res, { closedPeriod: row })
  }),
)

availabilityRouter.delete(
  '/closed-periods/:id',
  requirePermission('MANAGE_WORKING_HOURS'),
  asyncHandler(async (req, res) => {
    const id = String(req.params.id)
    const existing = await prisma.closedPeriod.findUnique({ where: { id } })
    if (!existing) throw notFound('Closed period not found')
    await prisma.closedPeriod.delete({ where: { id } })
    await writeAudit(prisma, {
      userId: req.user!.id,
      action: 'CLOSED_PERIOD_DELETED',
      entityType: 'ClosedPeriod',
      entityId: id,
      ip: req.ip,
    })
    return noContent(res)
  }),
)

availabilityRouter.get(
  '/settings',
  requirePermission('VIEW_APPOINTMENTS'),
  asyncHandler(async (_req, res) => ok(res, { settings: await getClinicSettings() })),
)

availabilityRouter.put(
  '/settings',
  requirePermission('MANAGE_SETTINGS'),
  asyncHandler(async (req, res) => {
    const input = parseInput(settingsInputSchema, req.body)
    const before = await getClinicSettings()
    const settings = await saveClinicSettings(input)
    await writeAudit(prisma, {
      userId: req.user!.id,
      action: 'SETTINGS_UPDATED',
      entityType: 'Setting',
      previous: before as unknown as Prisma.InputJsonValue,
      next: settings as unknown as Prisma.InputJsonValue,
      ip: req.ip,
    })
    return ok(res, { settings })
  }),
)
