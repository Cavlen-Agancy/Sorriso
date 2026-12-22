// Must be imported before anything that reads configuration.
process.env.NODE_ENV = 'test'
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://sorriso:sorriso@127.0.0.1:55433/sorriso_test?schema=public'
process.env.CLINIC_TIMEZONE = 'Africa/Cairo'
process.env.SESSION_COOKIE = 'sorriso_session'
process.env.WEB_ORIGIN = 'http://localhost:3000'
process.env.PORT = '0'
