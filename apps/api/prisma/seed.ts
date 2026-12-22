/**
 * Idempotent seed: permissions, built-in roles, the owner account, clinic
 * settings, working hours and the clinic's services. Safe to run repeatedly.
 */
import 'dotenv/config'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'
import { DEFAULT_ROLE_PERMISSIONS, PERMISSIONS, PERMISSION_LABELS, SYSTEM_ROLES } from '@sorriso/shared'

const prisma = new PrismaClient()
const here = dirname(fileURLToPath(import.meta.url))

interface SeedService {
  slug: string
  nameAr: string
  nameEn: string
  descriptionAr: string | null
  descriptionEn: string | null
  durationMinutes: number
  sortOrder: number
  isActive: boolean
}

async function seedPermissions() {
  for (const code of PERMISSIONS) {
    await prisma.permission.upsert({
      where: { code },
      create: { code, description: PERMISSION_LABELS[code].en },
      update: { description: PERMISSION_LABELS[code].en },
    })
  }
}

async function seedRoles() {
  for (const name of Object.values(SYSTEM_ROLES)) {
    const role = await prisma.role.upsert({
      where: { name },
      create: { name, isSystem: true, description: `${name} (built-in)` },
      update: { isSystem: true },
    })
    const codes = DEFAULT_ROLE_PERMISSIONS[name]
    const permissions = await prisma.permission.findMany({ where: { code: { in: codes } } })
    await prisma.rolePermission.deleteMany({ where: { roleId: role.id } })
    await prisma.rolePermission.createMany({
      data: permissions.map((p) => ({ roleId: role.id, permissionId: p.id })),
      skipDuplicates: true,
    })
  }
}

async function seedOwner() {
  const email = (process.env.SEED_OWNER_EMAIL ?? 'owner@sorisoclinics.com').toLowerCase()
  const password = process.env.SEED_OWNER_PASSWORD ?? 'Sorriso!Owner2026'
  const fullName = process.env.SEED_OWNER_NAME ?? 'Sorriso Owner'
  const ownerRole = await prisma.role.findUniqueOrThrow({ where: { name: 'OWNER' } })

  const existing = await prisma.user.findUnique({ where: { email } })
  if (existing) {
    console.log(`[seed] owner already exists: ${email}`)
    return
  }
  await prisma.user.create({
    data: { email, fullName, passwordHash: await bcrypt.hash(password, 12), roleId: ownerRole.id },
  })
  console.log(`[seed] owner created: ${email}`)
}

async function seedSettings() {
  const defaults: Record<string, unknown> = {
    slotStepMinutes: 15,
    minLeadMinutes: 60,
    maxAdvanceDays: 90,
    clinicPhone: '01002263800',
    clinicEmail: 'info@sorisoclinics.com',
    clinicAddressAr: 'ذا جيت بلازا مول، مبنى B1، الدور الثاني، وحدة 13، الشيخ زايد',
    clinicAddressEn: 'The Gate Plaza Mall, Building B1, 2nd floor, Unit 13, Sheikh Zayed',
    whatsappNumber: '201002263800',
  }
  for (const [key, value] of Object.entries(defaults)) {
    await prisma.setting.upsert({
      where: { key },
      create: { key, value: { value: value as never } },
      update: {},
    })
  }
}

async function seedWorkingHours() {
  // 0 = Sunday ... 6 = Saturday. The clinic is closed on Friday.
  const schedule = [
    { dayOfWeek: 0, isOpen: true },
    { dayOfWeek: 1, isOpen: true },
    { dayOfWeek: 2, isOpen: true },
    { dayOfWeek: 3, isOpen: true },
    { dayOfWeek: 4, isOpen: true },
    { dayOfWeek: 5, isOpen: false },
    { dayOfWeek: 6, isOpen: true },
  ]
  for (const day of schedule) {
    await prisma.workingHours.upsert({
      where: { dayOfWeek: day.dayOfWeek },
      create: { ...day, openTime: '14:00', closeTime: '22:00' },
      update: {},
    })
  }
}

async function seedServices() {
  const rows: SeedService[] = JSON.parse(readFileSync(join(here, 'seed-services.json'), 'utf8'))
  for (const row of rows) {
    await prisma.service.upsert({
      where: { slug: row.slug },
      create: {
        slug: row.slug,
        nameAr: row.nameAr,
        nameEn: row.nameEn,
        descriptionAr: row.descriptionAr,
        descriptionEn: row.descriptionEn,
        durationMinutes: row.durationMinutes,
        sortOrder: row.sortOrder,
        isActive: row.isActive,
      },
      update: {
        nameAr: row.nameAr,
        nameEn: row.nameEn,
        descriptionAr: row.descriptionAr,
        descriptionEn: row.descriptionEn,
        durationMinutes: row.durationMinutes,
        sortOrder: row.sortOrder,
      },
    })
  }
  console.log(`[seed] services: ${rows.length}`)
}

async function seedTracking() {
  for (const provider of ['META_PIXEL', 'GA4', 'GOOGLE_ADS', 'TIKTOK_PIXEL'] as const) {
    await prisma.trackingIntegration.upsert({
      where: { provider },
      create: { provider, isEnabled: false, trackingId: null },
      update: {},
    })
  }
}

async function main() {
  await seedPermissions()
  await seedRoles()
  await seedOwner()
  await seedSettings()
  await seedWorkingHours()
  await seedServices()
  await seedTracking()
  console.log('[seed] done')
}

main()
  .catch((error) => {
    console.error('[seed] failed', error)
    process.exitCode = 1
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
