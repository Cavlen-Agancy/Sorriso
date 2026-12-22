import express, { Router } from 'express'
import cookieParser from 'cookie-parser'
import cors from 'cors'
import helmet from 'helmet'
import { pinoHttp } from 'pino-http'
import { env } from './config/env.js'
import { attachUser } from './middleware/auth.js'
import { originCheck } from './middleware/security.js'
import { errorHandler, notFoundHandler } from './middleware/error.js'
import { authRouter } from './modules/auth/auth.routes.js'
import { publicRouter } from './modules/public/public.routes.js'
import { appointmentsRouter } from './modules/appointments/appointments.routes.js'
import { servicesRouter } from './modules/services/services.routes.js'
import { patientsRouter } from './modules/patients/patients.routes.js'
import { availabilityRouter } from './modules/availability/availability.routes.js'
import { staffRouter } from './modules/staff/staff.routes.js'
import { notificationsRouter } from './modules/notifications/notifications.routes.js'
import { marketingRouter } from './modules/marketing/marketing.routes.js'
import { auditRouter } from './modules/audit/audit.routes.js'
import { overviewRouter } from './modules/overview/overview.routes.js'
import { prisma } from './lib/prisma.js'

export function createApp() {
  const app = express()
  app.set('trust proxy', 1)
  app.disable('x-powered-by')

  app.use(helmet())
  app.use(
    cors({
      origin: env.webOrigin,
      credentials: true,
    }),
  )
  app.use(express.json({ limit: '200kb' }))
  app.use(cookieParser())
  if (env.nodeEnv !== 'test') {
    app.use(pinoHttp({ quietReqLogger: true, autoLogging: { ignore: (req) => req.url === '/api/health' } }))
  }
  app.use(originCheck)
  app.use(attachUser)

  app.get('/api/health', async (_req, res) => {
    try {
      await prisma.$queryRaw`SELECT 1`
      res.json({ status: 'ok', db: 'up', time: new Date().toISOString() })
    } catch {
      res.status(503).json({ status: 'degraded', db: 'down' })
    }
  })

  const v1 = Router()
  v1.use('/auth', authRouter)
  v1.use('/public', publicRouter)
  v1.use('/admin/overview', overviewRouter)
  v1.use('/admin/appointments', appointmentsRouter)
  v1.use('/admin/services', servicesRouter)
  v1.use('/admin/patients', patientsRouter)
  v1.use('/admin/availability', availabilityRouter)
  v1.use('/admin/staff', staffRouter)
  v1.use('/admin/notifications', notificationsRouter)
  v1.use('/admin/marketing', marketingRouter)
  v1.use('/admin/audit-logs', auditRouter)
  app.use('/api/v1', v1)

  app.use(notFoundHandler)
  app.use(errorHandler)
  return app
}
