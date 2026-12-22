import { Router } from 'express'
import { paginationSchema, patientUpdateSchema } from '@sorriso/shared'
import { z } from 'zod'
import { asyncHandler } from '../../http/async-handler.js'
import { ok, paginated } from '../../http/respond.js'
import { parseInput } from '../../http/validate.js'
import { requirePermission } from '../../middleware/auth.js'
import { getPatient, getPatientHistory, listPatients, updatePatient } from './patients.service.js'
import { writeAudit } from '../../lib/audit.js'
import { prisma } from '../../lib/prisma.js'

export const patientsRouter = Router()

const listQuery = paginationSchema.extend({ q: z.string().trim().max(120).optional() })

patientsRouter.get(
  '/',
  requirePermission('VIEW_APPOINTMENTS'),
  asyncHandler(async (req, res) => {
    const query = parseInput(listQuery, req.query)
    const { items, total } = await listPatients(query)
    return paginated(res, items, query.page, query.pageSize, total)
  }),
)

patientsRouter.get(
  '/:id',
  requirePermission('VIEW_APPOINTMENTS'),
  asyncHandler(async (req, res) => {
    const id = String(req.params.id)
    return ok(res, { patient: await getPatient(id), appointments: await getPatientHistory(id) })
  }),
)

patientsRouter.patch(
  '/:id',
  requirePermission('MANAGE_PATIENTS'),
  asyncHandler(async (req, res) => {
    const input = parseInput(patientUpdateSchema, req.body)
    const id = String(req.params.id)
    const before = await getPatient(id)
    const patient = await updatePatient(id, input)
    await writeAudit(prisma, {
      userId: req.user!.id,
      action: 'PATIENT_UPDATED',
      entityType: 'Patient',
      entityId: id,
      previous: { fullName: before.fullName, phone: before.phone },
      next: { fullName: patient.fullName, phone: patient.phone },
      ip: req.ip,
    })
    return ok(res, { patient })
  }),
)
