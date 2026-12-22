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
  webOrigin: [
    ...(process.env.WEB_ORIGIN ?? 'http://localhost:3000').split(','),
    ...(process.env.PUBLIC_ORIGIN ?? '').split(','),
  ]
    .map((o) => o.trim())
    .filter(Boolean),
  clinicTimezone: process.env.CLINIC_TIMEZONE ?? 'Africa/Cairo',
  sessionCookie: process.env.SESSION_COOKIE ?? 'sorriso_session',
  sessionTtlHours: Number(process.env.SESSION_TTL_HOURS ?? 168),
  /** Public origin the site is served from, used for cookie and CORS decisions. */
  publicOrigin: process.env.PUBLIC_ORIGIN ?? '',
  /**
   * Session cookies may only be marked Secure when the site is actually served
   * over HTTPS; on plain HTTP the browser would silently drop them and every
   * sign-in would bounce straight back to the login page.
   */
  cookieSecure: /^https:/i.test(process.env.PUBLIC_ORIGIN ?? process.env.WEB_ORIGIN ?? ''),
} as const
