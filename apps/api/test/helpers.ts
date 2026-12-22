import './env.js'
import type { AddressInfo } from 'node:net'
import type { Server } from 'node:http'
import { createApp } from '../src/app.js'
import { prisma } from '../src/lib/prisma.js'
import { hashPassword } from '../src/lib/auth.js'
import { DEFAULT_ROLE_PERMISSIONS, PERMISSIONS, PERMISSION_LABELS } from '@sorriso/shared'

export const OWNER_EMAIL = 'owner@test.local'
export const OWNER_PASSWORD = 'OwnerPassword123!'
export const RECEPTION_EMAIL = 'reception@test.local'
export const RECEPTION_PASSWORD = 'ReceptionPass123!'

export interface TestServer {
  baseUrl: string
  close: () => Promise<void>
}

export async function startServer(): Promise<TestServer> {
  const app = createApp()
  const server: Server = app.listen(0)
  await new Promise<void>((resolve) => server.once('listening', () => resolve()))
  const { port } = server.address() as AddressInfo
  return {
    baseUrl: `http://127.0.0.1:${port}`,
    close: () =>
      new Promise<void>((resolve) => {
        server.close(() => resolve())
      }),
  }
}

export async function resetDatabase(): Promise<void> {
  await prisma.$executeRawUnsafe(`
    TRUNCATE TABLE
      "AppointmentHistory", "Appointment", "Patient", "Service", "NotificationRead",
      "Notification", "AuditLog", "ConsentRecord", "Session", "User", "RolePermission",
      "Role", "Permission", "WorkingHours", "BreakPeriod", "Holiday", "ClosedPeriod",
      "TrackingIntegration", "Setting"
    RESTART IDENTITY CASCADE
  `)
}

export async function seedAuth(): Promise<void> {
  for (const code of PERMISSIONS) {
    await prisma.permission.upsert({
      where: { code },
      create: { code, description: PERMISSION_LABELS[code].en },
      update: {},
    })
  }
  const roles = ['OWNER', 'ADMIN', 'MANAGER', 'RECEPTIONIST'] as const
  for (const name of roles) {
    const role = await prisma.role.upsert({
      where: { name },
      create: { name, isSystem: true },
      update: {},
    })
    const perms = await prisma.permission.findMany({ where: { code: { in: DEFAULT_ROLE_PERMISSIONS[name] } } })
    await prisma.rolePermission.createMany({
      data: perms.map((p) => ({ roleId: role.id, permissionId: p.id })),
      skipDuplicates: true,
    })
  }
  const ownerRole = await prisma.role.findUniqueOrThrow({ where: { name: 'OWNER' } })
  const receptionRole = await prisma.role.findUniqueOrThrow({ where: { name: 'RECEPTIONIST' } })

  await prisma.user.create({
    data: {
      email: OWNER_EMAIL,
      fullName: 'Test Owner',
      passwordHash: await hashPassword(OWNER_PASSWORD),
      roleId: ownerRole.id,
    },
  })
  await prisma.user.create({
    data: {
      email: RECEPTION_EMAIL,
      fullName: 'Test Reception',
      passwordHash: await hashPassword(RECEPTION_PASSWORD),
      roleId: receptionRole.id,
    },
  })
}

export async function seedClinic(): Promise<{ serviceId: string; serviceSlug: string }> {
  for (let day = 0; day <= 6; day += 1) {
    await prisma.workingHours.create({
      data: { dayOfWeek: day, isOpen: day !== 5, openTime: '10:00', closeTime: '18:00' },
    })
  }
  const service = await prisma.service.create({
    data: {
      slug: 'dental-checkup',
      nameAr: 'كشف وفحص الأسنان',
      nameEn: 'Dental Checkup',
      descriptionAr: 'فحص شامل',
      descriptionEn: 'Full exam',
      durationMinutes: 30,
      sortOrder: 1,
    },
  })
  await prisma.setting.create({ data: { key: 'slotStepMinutes', value: { value: 15 } } })
  await prisma.setting.create({ data: { key: 'minLeadMinutes', value: { value: 0 } } })
  await prisma.setting.create({ data: { key: 'maxAdvanceDays', value: { value: 90 } } })
  return { serviceId: service.id, serviceSlug: service.slug }
}

export async function login(baseUrl: string, email: string, password: string): Promise<string> {
  const res = await fetch(`${baseUrl}/api/v1/auth/login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email, password }),
  })
  if (!res.ok) throw new Error(`login failed: ${res.status} ${await res.text()}`)
  const cookie = res.headers.getSetCookie?.()[0] ?? res.headers.get('set-cookie') ?? ''
  return cookie.split(';')[0]
}

export interface ApiResult<T> {
  status: number
  body: T
}

export async function api<T = unknown>(
  baseUrl: string,
  path: string,
  options: { method?: string; body?: unknown; cookie?: string } = {},
): Promise<ApiResult<T>> {
  const res = await fetch(`${baseUrl}${path}`, {
    method: options.method ?? 'GET',
    headers: {
      'content-type': 'application/json',
      ...(options.cookie ? { cookie: options.cookie } : {}),
    },
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  })
  const text = await res.text()
  const body = text ? (JSON.parse(text) as T) : (undefined as T)
  return { status: res.status, body }
}

/** Next open date (skips Friday, the closed day in tests). */
export function nextOpenDate(offsetDays = 1): string {
  const date = new Date()
  date.setUTCDate(date.getUTCDate() + offsetDays)
  while (date.getUTCDay() === 5) date.setUTCDate(date.getUTCDate() + 1)
  return date.toISOString().slice(0, 10)
}

export { prisma }
