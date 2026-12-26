import { Router } from 'express'
import { roleInputSchema, staffCreateSchema, staffUpdateSchema, PERMISSIONS } from '@sorriso/shared'
import { asyncHandler } from '../../http/async-handler.js'
import { created, noContent, ok } from '../../http/respond.js'
import { parseInput } from '../../http/validate.js'
import { requirePermission } from '../../middleware/auth.js'
import { prisma } from '../../lib/prisma.js'
import { hashPassword } from '../../lib/auth.js'
import { conflict, forbidden, notFound, unprocessable } from '../../http/errors.js'
import { writeAudit } from '../../lib/audit.js'

export const staffRouter = Router()

const userSelect = {
  id: true,
  email: true,
  fullName: true,
  isActive: true,
  lastLoginAt: true,
  createdAt: true,
  roleId: true,
  role: { select: { id: true, name: true, isSystem: true } },
} as const

staffRouter.get(
  '/users',
  requirePermission('MANAGE_STAFF'),
  asyncHandler(async (_req, res) => {
    const users = await prisma.user.findMany({
      where: { deletedAt: null },
      orderBy: { createdAt: 'asc' },
      select: userSelect,
    })
    return ok(res, { users })
  }),
)

staffRouter.post(
  '/users',
  requirePermission('MANAGE_STAFF'),
  asyncHandler(async (req, res) => {
    const input = parseInput(staffCreateSchema, req.body)
    const role = await prisma.role.findUnique({ where: { id: input.roleId } })
    if (!role) throw notFound('Role not found')
    if (role.name === 'OWNER' && req.user!.roleName !== 'OWNER') {
      throw forbidden('Only the owner can create another owner')
    }
    const existing = await prisma.user.findUnique({ where: { email: input.email } })
    if (existing) throw conflict('A staff account with this email already exists')

    const user = await prisma.user.create({
      data: {
        email: input.email,
        fullName: input.fullName,
        passwordHash: await hashPassword(input.password),
        roleId: input.roleId,
        isActive: input.isActive,
      },
      select: userSelect,
    })
    await writeAudit(prisma, {
      userId: req.user!.id,
      action: 'STAFF_CREATED',
      entityType: 'User',
      entityId: user.id,
      next: { email: user.email, role: user.role.name },
      ip: req.ip,
    })
    return created(res, { user })
  }),
)

staffRouter.patch(
  '/users/:id',
  requirePermission('MANAGE_STAFF'),
  asyncHandler(async (req, res) => {
    const id = String(req.params.id)
    const input = parseInput(staffUpdateSchema, req.body)
    const target = await prisma.user.findFirst({ where: { id, deletedAt: null }, include: { role: true } })
    if (!target) throw notFound('Staff member not found')

    const actor = req.user!
    if (target.role.name === 'OWNER' && actor.id !== target.id) {
      throw forbidden('The owner account cannot be modified')
    }
    if (actor.id === target.id && (input.roleId || input.isActive === false)) {
      throw forbidden('You cannot change your own role or deactivate yourself')
    }
    if (input.roleId) {
      const role = await prisma.role.findUnique({ where: { id: input.roleId } })
      if (!role) throw notFound('Role not found')
      if (role.name === 'OWNER' && actor.roleName !== 'OWNER') {
        throw forbidden('Only the owner can promote another owner')
      }
    }

    const user = await prisma.user.update({
      where: { id },
      data: {
        email: input.email,
        fullName: input.fullName,
        roleId: input.roleId,
        isActive: input.isActive,
        ...(input.password ? { passwordHash: await hashPassword(input.password) } : {}),
      },
      select: userSelect,
    })
    await writeAudit(prisma, {
      userId: actor.id,
      action: 'STAFF_UPDATED',
      entityType: 'User',
      entityId: id,
      previous: { email: target.email, role: target.role.name, isActive: target.isActive },
      next: { email: user.email, role: user.role.name, isActive: user.isActive },
      ip: req.ip,
    })
    return ok(res, { user })
  }),
)

staffRouter.delete(
  '/users/:id',
  requirePermission('MANAGE_STAFF'),
  asyncHandler(async (req, res) => {
    const id = String(req.params.id)
    const target = await prisma.user.findFirst({ where: { id, deletedAt: null }, include: { role: true } })
    if (!target) throw notFound('Staff member not found')
    if (target.role.name === 'OWNER') throw forbidden('The owner account cannot be deleted')
    if (req.user!.id === target.id) throw forbidden('You cannot delete your own account')

    await prisma.user.update({ where: { id }, data: { deletedAt: new Date(), isActive: false } })
    await prisma.session.updateMany({ where: { userId: id, revokedAt: null }, data: { revokedAt: new Date() } })
    await writeAudit(prisma, {
      userId: req.user!.id,
      action: 'STAFF_DELETED',
      entityType: 'User',
      entityId: id,
      previous: { email: target.email, role: target.role.name },
      ip: req.ip,
    })
    return noContent(res)
  }),
)

staffRouter.get(
  '/roles',
  requirePermission('MANAGE_STAFF'),
  asyncHandler(async (_req, res) => {
    const roles = await prisma.role.findMany({
      orderBy: { createdAt: 'asc' },
      include: { permissions: { include: { permission: true } } },
    })
    // Removed accounts are kept with a deletedAt stamp, so the member count has
    // to skip them; counting every row left "Receptionist: 2 members" on a team
    // with nobody in it.
    const liveCounts = await prisma.user.groupBy({
      by: ['roleId'],
      where: { deletedAt: null },
      _count: { _all: true },
    })
    const countByRole = new Map(liveCounts.map((row) => [row.roleId, row._count._all]))
    return ok(res, {
      roles: roles.map((role) => ({
        id: role.id,
        name: role.name,
        description: role.description,
        isSystem: role.isSystem,
        userCount: countByRole.get(role.id) ?? 0,
        permissions: role.permissions.map((p) => p.permission.code),
      })),
      permissions: PERMISSIONS,
    })
  }),
)

staffRouter.post(
  '/roles',
  requirePermission('MANAGE_ROLES'),
  asyncHandler(async (req, res) => {
    const input = parseInput(roleInputSchema, req.body)
    const existing = await prisma.role.findUnique({ where: { name: input.name } })
    if (existing) throw conflict('A role with this name already exists')

    const permissions = await prisma.permission.findMany({ where: { code: { in: input.permissions } } })
    if (permissions.length !== input.permissions.length) throw unprocessable('Unknown permission code')

    const role = await prisma.role.create({
      data: {
        name: input.name,
        description: input.description ?? null,
        isSystem: false,
        permissions: { create: permissions.map((p) => ({ permissionId: p.id })) },
      },
    })
    await writeAudit(prisma, {
      userId: req.user!.id,
      action: 'ROLE_CREATED',
      entityType: 'Role',
      entityId: role.id,
      next: { name: role.name, permissions: input.permissions },
      ip: req.ip,
    })
    return created(res, { role: { id: role.id, name: role.name, permissions: input.permissions } })
  }),
)

staffRouter.patch(
  '/roles/:id',
  requirePermission('MANAGE_ROLES'),
  asyncHandler(async (req, res) => {
    const id = String(req.params.id)
    const input = parseInput(roleInputSchema.partial().extend({ permissions: roleInputSchema.shape.permissions.optional() }), req.body)
    const role = await prisma.role.findUnique({ where: { id } })
    if (!role) throw notFound('Role not found')
    if (role.name === 'OWNER') throw forbidden('The owner role cannot be changed')
    if (role.isSystem && input.name) throw forbidden('Built-in roles cannot be renamed')

    const permissions = input.permissions
      ? await prisma.permission.findMany({ where: { code: { in: input.permissions } } })
      : null
    if (permissions && input.permissions && permissions.length !== input.permissions.length) {
      throw unprocessable('Unknown permission code')
    }

    await prisma.$transaction(async (tx) => {
      await tx.role.update({ where: { id }, data: { name: input.name, description: input.description } })
      if (permissions && input.permissions) {
        await tx.rolePermission.deleteMany({ where: { roleId: id } })
        await tx.rolePermission.createMany({
          data: permissions.map((p) => ({ roleId: id, permissionId: p.id })),
        })
      }
    })

    await writeAudit(prisma, {
      userId: req.user!.id,
      action: 'ROLE_UPDATED',
      entityType: 'Role',
      entityId: id,
      next: { name: input.name ?? role.name, permissions: input.permissions ?? null },
      ip: req.ip,
    })
    return ok(res, { success: true })
  }),
)

staffRouter.delete(
  '/roles/:id',
  requirePermission('MANAGE_ROLES'),
  asyncHandler(async (req, res) => {
    const id = String(req.params.id)
    const role = await prisma.role.findUnique({ where: { id }, include: { _count: { select: { users: true } } } })
    if (!role) throw notFound('Role not found')
    if (role.isSystem || role.name === 'OWNER') throw forbidden('Built-in roles cannot be deleted')
    if (role._count.users > 0) throw conflict('Move the staff in this role first')

    await prisma.role.delete({ where: { id } })
    await writeAudit(prisma, {
      userId: req.user!.id,
      action: 'ROLE_DELETED',
      entityType: 'Role',
      entityId: id,
      previous: { name: role.name },
      ip: req.ip,
    })
    return noContent(res)
  }),
)
