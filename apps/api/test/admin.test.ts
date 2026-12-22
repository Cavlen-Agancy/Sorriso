import './env.js'
import { after, before, describe, test } from 'node:test'
import assert from 'node:assert/strict'
import {
  api,
  login,
  nextOpenDate,
  OWNER_EMAIL,
  OWNER_PASSWORD,
  prisma,
  RECEPTION_EMAIL,
  RECEPTION_PASSWORD,
  resetDatabase,
  seedAuth,
  seedClinic,
  startServer,
  type TestServer,
} from './helpers.js'

let server: TestServer
let ownerCookie: string
let receptionCookie: string
let serviceId: string
let date: string
let appointmentId: string

interface AnyBody {
  data?: any
  error?: { code: string; message: string }
}

before(async () => {
  await resetDatabase()
  await seedAuth()
  const clinic = await seedClinic()
  serviceId = clinic.serviceId
  date = nextOpenDate(2)
  server = await startServer()
  ownerCookie = await login(server.baseUrl, OWNER_EMAIL, OWNER_PASSWORD)
  receptionCookie = await login(server.baseUrl, RECEPTION_EMAIL, RECEPTION_PASSWORD)
})

after(async () => {
  await server.close()
  await prisma.$disconnect()
})

describe('authentication', () => {
  test('rejects a wrong password', async () => {
    const res = await api(server.baseUrl, '/api/v1/auth/login', {
      method: 'POST',
      body: { email: OWNER_EMAIL, password: 'wrong-password-123' },
    })
    assert.equal(res.status, 401)
  })

  test('returns the session user', async () => {
    const res = await api<AnyBody>(server.baseUrl, '/api/v1/auth/me', { cookie: ownerCookie })
    assert.equal(res.status, 200)
    assert.equal(res.body.data.user.email, OWNER_EMAIL)
    assert.ok(res.body.data.user.permissions.includes('MANAGE_STAFF'))
  })

  test('rejects anonymous access to admin endpoints', async () => {
    const res = await api(server.baseUrl, '/api/v1/admin/appointments')
    assert.equal(res.status, 401)
  })
})

describe('permissions', () => {
  test('receptionist cannot manage services', async () => {
    const res = await api(server.baseUrl, '/api/v1/admin/services', {
      method: 'POST',
      cookie: receptionCookie,
      body: { nameAr: 'اختبار', nameEn: 'Test', durationMinutes: 30 },
    })
    assert.equal(res.status, 403)
  })

  test('receptionist can read appointments', async () => {
    const res = await api(server.baseUrl, '/api/v1/admin/appointments', { cookie: receptionCookie })
    assert.equal(res.status, 200)
  })

  test('receptionist cannot see audit logs', async () => {
    const res = await api(server.baseUrl, '/api/v1/admin/audit-logs', { cookie: receptionCookie })
    assert.equal(res.status, 403)
  })
})

describe('services', () => {
  test('creates, updates and archives a service', async () => {
    const created = await api<AnyBody>(server.baseUrl, '/api/v1/admin/services', {
      method: 'POST',
      cookie: ownerCookie,
      body: { nameAr: 'تبييض', nameEn: 'Whitening', durationMinutes: 60, price: 1500, sortOrder: 5 },
    })
    assert.equal(created.status, 201)
    assert.equal(created.body.data.service.slug, 'whitening')

    const id = created.body.data.service.id
    const updated = await api<AnyBody>(server.baseUrl, `/api/v1/admin/services/${id}`, {
      method: 'PATCH',
      cookie: ownerCookie,
      body: { durationMinutes: 90 },
    })
    assert.equal(updated.status, 200)
    assert.equal(updated.body.data.service.durationMinutes, 90)

    const archived = await api(server.baseUrl, `/api/v1/admin/services/${id}`, {
      method: 'DELETE',
      cookie: ownerCookie,
    })
    assert.equal(archived.status, 200)
    const publicList = await api<AnyBody>(server.baseUrl, '/api/v1/public/services')
    assert.ok(!publicList.body.data.services.some((s: { id: string }) => s.id === id))
  })
})

describe('appointments lifecycle', () => {
  test('creates an appointment from the dashboard', async () => {
    const res = await api<AnyBody>(server.baseUrl, '/api/v1/admin/appointments', {
      method: 'POST',
      cookie: ownerCookie,
      body: {
        patient: { fullName: 'Karim Hassan', phone: '01555555555' },
        serviceId,
        startsAt: `${date}T10:00:00+02:00`,
        status: 'CONFIRMED',
        internalNotes: 'First visit',
      },
    })
    assert.equal(res.status, 201)
    appointmentId = res.body.data.appointment.id
    assert.equal(res.body.data.appointment.status, 'CONFIRMED')
    assert.equal(res.body.data.appointment.serviceDurationMinutes, 30)
  })

  test('blocks a second appointment on the same slot', async () => {
    const res = await api<AnyBody>(server.baseUrl, '/api/v1/admin/appointments', {
      method: 'POST',
      cookie: ownerCookie,
      body: {
        patient: { fullName: 'Other Patient', phone: '01555555556' },
        serviceId,
        startsAt: `${date}T10:00:00+02:00`,
        status: 'CONFIRMED',
      },
    })
    assert.equal(res.status, 409)
  })

  test('reschedules to a free slot', async () => {
    const res = await api<AnyBody>(server.baseUrl, `/api/v1/admin/appointments/${appointmentId}`, {
      method: 'PATCH',
      cookie: ownerCookie,
      body: { startsAt: `${date}T12:00:00+02:00`, reason: 'Patient asked' },
    })
    assert.equal(res.status, 200)
    assert.equal(res.body.data.appointment.startsAt, `${date}T10:00:00.000Z`)
  })

  test('changing the service recalculates the end time and snapshot', async () => {
    const long = await api<AnyBody>(server.baseUrl, '/api/v1/admin/services', {
      method: 'POST',
      cookie: ownerCookie,
      body: { nameAr: 'جلسة طويلة', nameEn: 'Long Session', durationMinutes: 90, sortOrder: 9 },
    })
    const longId = long.body.data.service.id
    const res = await api<AnyBody>(server.baseUrl, `/api/v1/admin/appointments/${appointmentId}`, {
      method: 'PATCH',
      cookie: ownerCookie,
      body: { serviceId: longId, reason: 'Needs longer session' },
    })
    assert.equal(res.status, 200)
    assert.equal(res.body.data.appointment.serviceDurationMinutes, 90)
    const start = new Date(res.body.data.appointment.startsAt).getTime()
    const end = new Date(res.body.data.appointment.endsAt).getTime()
    assert.equal(end - start, 90 * 60_000)
  })

  test('history records the changes with the actor', async () => {
    const res = await api<AnyBody>(server.baseUrl, `/api/v1/admin/appointments/${appointmentId}`, {
      cookie: ownerCookie,
    })
    assert.equal(res.status, 200)
    const actions = res.body.data.appointment.history.map((h: { action: string }) => h.action)
    assert.ok(actions.includes('CREATED'))
    assert.ok(actions.includes('RESCHEDULED'))
    assert.ok(actions.includes('SERVICE_CHANGED'))
    assert.ok(res.body.data.appointment.history[0].changedBy.fullName)
  })

  test('rejects an invalid status transition', async () => {
    const res = await api<AnyBody>(server.baseUrl, `/api/v1/admin/appointments/${appointmentId}/status`, {
      method: 'POST',
      cookie: ownerCookie,
      body: { status: 'PENDING' },
    })
    assert.equal(res.status, 422)
  })

  test('completes the appointment and frees the slot', async () => {
    const done = await api<AnyBody>(server.baseUrl, `/api/v1/admin/appointments/${appointmentId}/status`, {
      method: 'POST',
      cookie: ownerCookie,
      body: { status: 'COMPLETED' },
    })
    assert.equal(done.status, 200)

    const free = await api<AnyBody>(server.baseUrl, `/api/v1/public/availability?serviceId=${serviceId}&date=${date}`)
    assert.ok(free.body.data.slots.some((s: { startAt: string }) => s.startAt.startsWith(`${date}T12:00`)))
  })

  test('search finds the appointment by reference and phone', async () => {
    const created = await api<AnyBody>(server.baseUrl, '/api/v1/admin/appointments', {
      method: 'POST',
      cookie: ownerCookie,
      body: {
        patient: { fullName: 'Sara Ali', phone: '01555551234' },
        serviceId,
        startsAt: `${date}T14:00:00+02:00`,
        status: 'PENDING',
      },
    })
    const reference = created.body.data.appointment.reference
    const byRef = await api<AnyBody>(server.baseUrl, `/api/v1/admin/appointments?q=${reference}`, {
      cookie: ownerCookie,
    })
    assert.equal(byRef.body.data.items.length, 1)
    const byPhone = await api<AnyBody>(server.baseUrl, '/api/v1/admin/appointments?q=01555551234', {
      cookie: ownerCookie,
    })
    assert.equal(byPhone.body.data.items.length, 1)
  })
})

describe('notifications and audit', () => {
  test('new bookings create notifications that can be marked read', async () => {
    const unread = await api<AnyBody>(server.baseUrl, '/api/v1/admin/notifications/unread-count', {
      cookie: ownerCookie,
    })
    assert.ok(unread.body.data.count >= 1)

    const list = await api<AnyBody>(server.baseUrl, '/api/v1/admin/notifications', { cookie: ownerCookie })
    const first = list.body.data.items[0]
    assert.equal(first.isRead, false)

    await api(server.baseUrl, `/api/v1/admin/notifications/${first.id}/read`, {
      method: 'POST',
      cookie: ownerCookie,
    })
    const after = await api<AnyBody>(server.baseUrl, '/api/v1/admin/notifications/unread-count', {
      cookie: ownerCookie,
    })
    assert.equal(after.body.data.count, unread.body.data.count - 1)

    await api(server.baseUrl, '/api/v1/admin/notifications/read-all', { method: 'POST', cookie: ownerCookie })
    const cleared = await api<AnyBody>(server.baseUrl, '/api/v1/admin/notifications/unread-count', {
      cookie: ownerCookie,
    })
    assert.equal(cleared.body.data.count, 0)
  })

  test('audit log records administrative actions', async () => {
    const res = await api<AnyBody>(server.baseUrl, '/api/v1/admin/audit-logs?pageSize=50', { cookie: ownerCookie })
    assert.equal(res.status, 200)
    const actions = res.body.data.items.map((i: { action: string }) => i.action)
    assert.ok(actions.includes('AUTH_LOGIN'))
    assert.ok(actions.includes('APPOINTMENT_CREATED'))
    assert.ok(actions.includes('SERVICE_CREATED'))
    assert.ok(actions.includes('APPOINTMENT_RESCHEDULED'))
  })
})

describe('staff protection', () => {
  test('the owner account cannot be deleted or demoted', async () => {
    const owner = await prisma.user.findUniqueOrThrow({ where: { email: OWNER_EMAIL } })
    const reception = await prisma.user.findUniqueOrThrow({ where: { email: RECEPTION_EMAIL } })

    const deleted = await api(server.baseUrl, `/api/v1/admin/staff/users/${owner.id}`, {
      method: 'DELETE',
      cookie: ownerCookie,
    })
    assert.equal(deleted.status, 403)

    const demote = await api(server.baseUrl, `/api/v1/admin/staff/users/${owner.id}`, {
      method: 'PATCH',
      cookie: ownerCookie,
      body: { roleId: reception.roleId },
    })
    assert.equal(demote.status, 403)
  })

  test('a user cannot change their own role', async () => {
    const me = await prisma.user.findUniqueOrThrow({ where: { email: RECEPTION_EMAIL } })
    const manager = await prisma.role.findUniqueOrThrow({ where: { name: 'MANAGER' } })
    const res = await api(server.baseUrl, `/api/v1/admin/staff/users/${me.id}`, {
      method: 'PATCH',
      cookie: receptionCookie,
      body: { roleId: manager.id },
    })
    assert.ok(res.status === 403 || res.status === 401)
  })

  test('built-in roles cannot be deleted', async () => {
    const manager = await prisma.role.findUniqueOrThrow({ where: { name: 'MANAGER' } })
    const res = await api(server.baseUrl, `/api/v1/admin/staff/roles/${manager.id}`, {
      method: 'DELETE',
      cookie: ownerCookie,
    })
    assert.equal(res.status, 403)
  })
})

describe('marketing integrations', () => {
  test('saves a tracking id and validates its format', async () => {
    const saved = await api<AnyBody>(server.baseUrl, '/api/v1/admin/marketing/integrations', {
      method: 'PUT',
      cookie: ownerCookie,
      body: { provider: 'GA4', trackingId: 'G-ABC123XYZ', isEnabled: true },
    })
    assert.equal(saved.status, 200)

    const checked = await api<AnyBody>(server.baseUrl, '/api/v1/admin/marketing/integrations/GA4/test', {
      method: 'POST',
      cookie: ownerCookie,
    })
    assert.equal(checked.body.data.valid, true)

    await api(server.baseUrl, '/api/v1/admin/marketing/integrations', {
      method: 'PUT',
      cookie: ownerCookie,
      body: { provider: 'GA4', trackingId: 'nonsense', isEnabled: true },
    })
    const badTest = await api<AnyBody>(server.baseUrl, '/api/v1/admin/marketing/integrations/GA4/test', {
      method: 'POST',
      cookie: ownerCookie,
    })
    assert.equal(badTest.body.data.valid, false)
  })

  test('public tracking endpoint only exposes enabled integrations', async () => {
    await api(server.baseUrl, '/api/v1/admin/marketing/integrations', {
      method: 'PUT',
      cookie: ownerCookie,
      body: { provider: 'GA4', trackingId: 'G-ABC123XYZ', isEnabled: true },
    })
    const res = await api<AnyBody>(server.baseUrl, '/api/v1/public/tracking')
    const providers = res.body.data.integrations.map((i: { provider: string }) => i.provider)
    assert.deepEqual(providers, ['GA4'])
  })
})
