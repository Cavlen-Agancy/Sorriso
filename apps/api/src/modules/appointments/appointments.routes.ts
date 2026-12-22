import { Router } from 'express'
import { z } from 'zod'
import {
  appointmentCreateAdminSchema,
  appointmentListQuerySchema,
  appointmentStatusSchema,
  appointmentUpdateSchema,
  paginationSchema,
} from '@sorriso/shared'
import { asyncHandler } from '../../http/async-handler.js'
import { created, ok, paginated } from '../../http/respond.js'
import { parseInput } from '../../http/validate.js'
import { requirePermission } from '../../middleware/auth.js'
import {
  changeAppointmentStatus,
  createAdminAppointment,
  getAppointment,
  getCalendar,
  listAppointments,
  updateAppointment,
} from './appointments.service.js'

export const appointmentsRouter = Router()

const calendarQuery = z.object({
  from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
})

appointmentsRouter.get(
  '/',
  requirePermission('VIEW_APPOINTMENTS'),
  asyncHandler(async (req, res) => {
    const query = parseInput(appointmentListQuerySchema, req.query)
    const { items, total } = await listAppointments(query)
    return paginated(res, items, query.page, query.pageSize, total)
  }),
)

appointmentsRouter.get(
  '/calendar',
  requirePermission('VIEW_APPOINTMENTS'),
  asyncHandler(async (req, res) => {
    const query = parseInput(calendarQuery, req.query)
    return ok(res, { appointments: await getCalendar(query.from, query.to) })
  }),
)

appointmentsRouter.post(
  '/',
  requirePermission('CREATE_APPOINTMENTS'),
  asyncHandler(async (req, res) => {
    const input = parseInput(appointmentCreateAdminSchema, req.body)
    const actor = { id: req.user!.id, ip: req.ip, userAgent: req.get('user-agent') ?? undefined }
    return created(res, { appointment: await createAdminAppointment(input, actor) })
  }),
)

appointmentsRouter.get(
  '/:id',
  requirePermission('VIEW_APPOINTMENTS'),
  asyncHandler(async (req, res) => ok(res, { appointment: await getAppointment(String(req.params.id)) })),
)

appointmentsRouter.patch(
  '/:id',
  requirePermission('UPDATE_APPOINTMENTS'),
  asyncHandler(async (req, res) => {
    const input = parseInput(appointmentUpdateSchema, req.body)
    const actor = { id: req.user!.id, ip: req.ip, userAgent: req.get('user-agent') ?? undefined }
    return ok(res, { appointment: await updateAppointment(String(req.params.id), input, actor) })
  }),
)

appointmentsRouter.post(
  '/:id/status',
  asyncHandler(async (req, res) => {
    const input = parseInput(appointmentStatusSchema, req.body)
    const user = req.user!
    const isCancelling = input.status === 'CANCELLED' || input.status === 'REJECTED'
    const needed = isCancelling ? 'CANCEL_APPOINTMENTS' : 'UPDATE_APPOINTMENTS'
    if (!user.permissions.includes(needed)) {
      return res.status(403).json({ error: { code: 'FORBIDDEN', message: `Missing permission: ${needed}` } })
    }
    const actor = { id: user.id, ip: req.ip, userAgent: req.get('user-agent') ?? undefined }
    return ok(res, { appointment: await changeAppointmentStatus(String(req.params.id), input, actor) })
  }),
)

appointmentsRouter.get(
  '/:id/history',
  requirePermission('VIEW_APPOINTMENTS'),
  asyncHandler(async (req, res) => {
    const appointment = await getAppointment(String(req.params.id))
    return ok(res, { history: appointment.history })
  }),
)

export const _paginationSchema = paginationSchema
