import 'dotenv/config'

function required(name: string, fallback?: string): string {
  const value = process.env[name] ?? fallback
  if (value === undefined || value === '') {
    throw new Error(`Missing required environment variable: ${name}`)
  }
  return value
}

export const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  isProduction: (process.env.NODE_ENV ?? 'development') === 'production',
  port: Number(process.env.PORT ?? 4000),
  databaseUrl: required('DATABASE_URL'),
  webOrigin: (process.env.WEB_ORIGIN ?? 'http://localhost:3000').split(',').map((o) => o.trim()).filter(Boolean),
  clinicTimezone: process.env.CLINIC_TIMEZONE ?? 'Africa/Cairo',
  sessionCookie: process.env.SESSION_COOKIE ?? 'sorriso_session',
  sessionTtlHours: Number(process.env.SESSION_TTL_HOURS ?? 168),
  /** Public origin the API is reachable at, used only for docs/logging. */
  publicOrigin: process.env.API_PUBLIC_ORIGIN ?? '',
} as const
