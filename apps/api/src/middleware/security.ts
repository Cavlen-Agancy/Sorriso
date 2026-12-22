import type { NextFunction, Request, Response } from 'express'
import { env } from '../config/env.js'
import { forbidden } from '../http/errors.js'

function hostOf(value: string): string | null {
  try {
    return new URL(value).host.toLowerCase()
  } catch {
    return null
  }
}

/** Hosts the site is legitimately served from: the configured public origin
 * (either scheme, since http and https hit the same app) and the host this
 * very request arrived on. */
function allowedHosts(req: Request): string[] {
  const hosts = new Set<string>()
  const publicHost = hostOf(env.publicOrigin)
  if (publicHost) hosts.add(publicHost)
  for (const value of [req.get('host'), req.get('x-forwarded-host')]) {
    const host = value ? value.split(',')[0].trim().toLowerCase() : ''
    if (host) hosts.add(host)
  }
  return [...hosts]
}

/**
 * CSRF defence for cookie-authenticated requests: a state-changing request must
 * come from the site itself. Same-host requests always pass (the scheme may be
 * http today and https later); other origins must be listed in WEB_ORIGIN.
 */
export function originCheck(req: Request, _res: Response, next: NextFunction): void {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next()
  const origin = req.get('origin')
  if (!origin) return next()
  if (env.webOrigin.includes(origin)) return next()
  const originHost = hostOf(origin)
  if (originHost && allowedHosts(req).includes(originHost)) return next()
  return next(forbidden(`Request origin is not allowed (${origin})`))
}
