import { PrismaClient } from '@prisma/client'
import { env } from '../config/env.js'

/**
 * A single Prisma client for the whole process. All database access in the
 * product goes through this module and lives in the API only.
 */
export const prisma = new PrismaClient({
  log: env.isProduction ? ['error'] : ['error', 'warn'],
  datasources: { db: { url: env.databaseUrl } },
})

export type Tx = Parameters<Parameters<typeof prisma.$transaction>[0]>[0]
