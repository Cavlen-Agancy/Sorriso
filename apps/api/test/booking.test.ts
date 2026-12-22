import './env.js'
import { after, before, describe, test } from 'node:test'
import assert from 'node:assert/strict'
import {
  api,
  nextOpenDate,
  prisma,
  resetDatabase,
  seedAuth,
  seedClinic,
  startServer,
  type TestServer,
} from './helpers.js'

let server: TestServer
let serviceId: string
let date: string

interface BookingBody {
  data?: { reference: string; status: string; startsAt: string; endsAt: string }
  error?: { code: string; message: string }
}

function bookingBody(slot: string, overrides: Record<string, unknown> = {}) {
  return {
    serviceId,
    startsAt: slot,
    fullName: 'Mona Ahmed',
    phone: '0100 123 4567',
    email: 'mona@example.com',
    locale: 'ar',
    ...overrides,
  }
}

before(async () => {
  await resetDatabase()
  await seedAuth()
  const clinic = await seedClinic()
  serviceId = clinic.serviceId
  date = nextOpenDate(1)
  server = await startServer()
})

after(async () => {
  await server.close()
  await prisma.$disconnect()
})

describe('public availability', () => {
  test('returns slots inside opening hours for an open day', async () => {
    const res = await api<{ data: { isOpen: boolean; slots: Array<{ startAt: string }> } }>(
      server.baseUrl,
      `/api/v1/public/availability?serviceId=${serviceId}&date=${date}`,
    )
    assert.equal(res.status, 200)
    assert.equal(res.body.data.isOpen, true)
    assert.ok(res.body.data.slots.length > 0)
  })

  test('reports a closed day', async () => {
    const friday = (() => {
      const d = new Date(`${date}T00:00:00Z`)
      while (d.getUTCDay() !== 5) d.setUTCDate(d.getUTCDate() + 1)
      return d.toISOString().slice(0, 10)
    })()
    const res = await api<{ data: { isOpen: boolean; reason?: string } }>(
      server.baseUrl,
      `/api/v1/public/availability?serviceId=${serviceId}&date=${friday}`,
    )
    assert.equal(res.status, 200)
    assert.equal(res.body.data.isOpen, false)
    assert.equal(res.body.data.reason, 'CLOSED_DAY')
  })

  test('rejects an unknown service', async () => {
    const res = await api(server.baseUrl, `/api/v1/public/availability?serviceId=nope&date=${date}`)
    assert.equal(res.status, 404)
  })
})

describe('public booking', () => {
  test('creates a pending booking with a reference', async () => {
    const slots = await api<{ data: { slots: Array<{ startAt: string }> } }>(
      server.baseUrl,
      `/api/v1/public/availability?serviceId=${serviceId}&date=${date}`,
    )
    const slot = slots.body.data.slots[0].startAt
    const res = await api<BookingBody>(server.baseUrl, '/api/v1/public/bookings', {
      method: 'POST',
      body: bookingBody(slot),
    })
    assert.equal(res.status, 201)
    assert.match(res.body.data!.reference, /^SR-[A-Z0-9]{6}$/)
    assert.equal(res.body.data!.status, 'PENDING')
  })

  test('rejects the same slot twice', async () => {
    const slots = await api<{ data: { slots: Array<{ startAt: string }> } }>(
      server.baseUrl,
      `/api/v1/public/availability?serviceId=${serviceId}&date=${date}`,
    )
    const slot = slots.body.data.slots[1].startAt
    const first = await api<BookingBody>(server.baseUrl, '/api/v1/public/bookings', {
      method: 'POST',
      body: bookingBody(slot, { phone: '01001112222' }),
    })
    assert.equal(first.status, 201)
    const second = await api<BookingBody>(server.baseUrl, '/api/v1/public/bookings', {
      method: 'POST',
      body: bookingBody(slot, { phone: '01003334444' }),
    })
    assert.equal(second.status, 409)
  })

  test('rejects an overlapping slot', async () => {
    const slots = await api<{ data: { slots: Array<{ startAt: string }> } }>(
      server.baseUrl,
      `/api/v1/public/availability?serviceId=${serviceId}&date=${date}`,
    )
    const slot = new Date(slots.body.data.slots[2].startAt)
    const occupied = await api<BookingBody>(server.baseUrl, '/api/v1/public/bookings', {
      method: 'POST',
      body: bookingBody(slot.toISOString(), { phone: '01004443333' }),
    })
    assert.equal(occupied.status, 201)
    const overlapping = new Date(slot.getTime() + 15 * 60_000).toISOString()
    const res = await api<BookingBody>(server.baseUrl, '/api/v1/public/bookings', {
      method: 'POST',
      body: bookingBody(overlapping, { phone: '01005556666' }),
    })
    assert.equal(res.status, 409)
  })

  test('a booked slot disappears from availability', async () => {
    const slots = await api<{ data: { slots: Array<{ startAt: string }> } }>(
      server.baseUrl,
      `/api/v1/public/availability?serviceId=${serviceId}&date=${date}`,
    )
    const booked = slots.body.data.slots[3].startAt
    await api(server.baseUrl, '/api/v1/public/bookings', {
      method: 'POST',
      body: bookingBody(booked, { phone: '01007778888' }),
    })
    const after = await api<{ data: { slots: Array<{ startAt: string }> } }>(
      server.baseUrl,
      `/api/v1/public/availability?serviceId=${serviceId}&date=${date}`,
    )
    assert.ok(!after.body.data.slots.some((s) => s.startAt === booked))
  })

  test('two simultaneous requests for one slot: exactly one wins', async () => {
    const slots = await api<{ data: { slots: Array<{ startAt: string }> } }>(
      server.baseUrl,
      `/api/v1/public/availability?serviceId=${serviceId}&date=${date}`,
    )
    const slot = slots.body.data.slots[4].startAt
    const [a, b] = await Promise.all([
      api<BookingBody>(server.baseUrl, '/api/v1/public/bookings', {
        method: 'POST',
        body: bookingBody(slot, { phone: '01111111111' }),
      }),
      api<BookingBody>(server.baseUrl, '/api/v1/public/bookings', {
        method: 'POST',
        body: bookingBody(slot, { phone: '01222222222' }),
      }),
    ])
    const statuses = [a.status, b.status].sort()
    assert.deepEqual(statuses, [201, 409])
    const count = await prisma.appointment.count({
      where: { startsAt: new Date(slot), status: { in: ['PENDING', 'CONFIRMED'] } },
    })
    assert.equal(count, 1)
  })

  test('validates the phone number', async () => {
    const slots = await api<{ data: { slots: Array<{ startAt: string }> } }>(
      server.baseUrl,
      `/api/v1/public/availability?serviceId=${serviceId}&date=${date}`,
    )
    const res = await api<BookingBody>(server.baseUrl, '/api/v1/public/bookings', {
      method: 'POST',
      body: bookingBody(slots.body.data.slots[5].startAt, { phone: 'abc' }),
    })
    assert.equal(res.status, 422)
  })

  test('rejects a slot outside opening hours', async () => {
    const late = new Date(`${date}T22:00:00+02:00`).toISOString()
    const res = await api<BookingBody>(server.baseUrl, '/api/v1/public/bookings', {
      method: 'POST',
      body: bookingBody(late, { phone: '01009990000' }),
    })
    assert.equal(res.status, 409)
  })

  test('rejects an inactive service', async () => {
    const other = await prisma.service.create({
      data: { slug: 'hidden-service', nameAr: 'مخفي', nameEn: 'Hidden', durationMinutes: 30, isActive: false },
    })
    const res = await api<BookingBody>(server.baseUrl, '/api/v1/public/bookings', {
      method: 'POST',
      body: bookingBody(`${date}T10:00:00+02:00`, { phone: '01008887777', serviceId: other.id }),
    })
    assert.equal(res.status, 409)
  })

  test('a returning phone number reuses the same patient record', async () => {
    const slots = await api<{ data: { slots: Array<{ startAt: string }> } }>(
      server.baseUrl,
      `/api/v1/public/availability?serviceId=${serviceId}&date=${date}`,
    )
    await api(server.baseUrl, '/api/v1/public/bookings', {
      method: 'POST',
      body: bookingBody(slots.body.data.slots[6].startAt, { phone: '0100 123 4567', fullName: 'Mona A.' }),
    })
    const patients = await prisma.patient.findMany({ where: { phoneNormalized: '201001234567' } })
    assert.equal(patients.length, 1)
    assert.ok(patients[0].email)
  })
})
