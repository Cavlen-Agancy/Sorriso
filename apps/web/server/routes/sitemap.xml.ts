import { ARTICLES } from '~/data/articles'

/**
 * Sitemap for the public site: the fixed pages, every active service and every
 * published article, in both languages, with absolute URLs.
 * Draft articles are deliberately absent — they are not published yet.
 */
export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event)
  const origin = (config.public.siteUrl || 'https://sorriso.2.24.50.216.sslip.io').replace(/\/$/, '')

  const staticPaths = ['', '/about', '/services', '/gallery', '/booking', '/contact', '/privacy', '/articles']

  // The API origin is a build-time default; the container passes API_ORIGIN at
  // runtime, and the site's own /api proxy is the last resort.
  const apiOrigin = (process.env.API_ORIGIN || (config.apiOrigin as string) || origin).replace(/\/$/, '')
  let serviceSlugs: string[] = []
  for (const base of [apiOrigin, origin]) {
    try {
      const res = await $fetch<{ data: { services: Array<{ slug: string }> } }>(`${base}/api/v1/public/services`)
      serviceSlugs = (res?.data?.services ?? []).map((s) => s.slug)
      if (serviceSlugs.length) break
    } catch {
      serviceSlugs = []
    }
  }

  const paths: Array<{ loc: string; changefreq: string; priority: string }> = []
  for (const base of staticPaths) {
    for (const locale of ['ar', 'en']) {
      const prefix = locale === 'en' ? '/en' : ''
      const loc = `${origin}${prefix}${base}` || `${origin}/`
      paths.push({ loc: loc === origin ? `${origin}/` : loc, changefreq: base === '' ? 'weekly' : 'monthly', priority: base === '' ? '1.0' : '0.7' })
    }
  }
  for (const slug of serviceSlugs) {
    for (const locale of ['ar', 'en']) {
      const prefix = locale === 'en' ? '/en' : ''
      paths.push({ loc: `${origin}${prefix}/services/${slug}`, changefreq: 'monthly', priority: '0.6' })
    }
  }
  for (const article of ARTICLES.filter((a) => a.status === 'published')) {
    for (const locale of ['ar', 'en']) {
      const prefix = locale === 'en' ? '/en' : ''
      paths.push({ loc: `${origin}${prefix}/articles/${article.slug}`, changefreq: 'yearly', priority: '0.5' })
    }
  }

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths
  .map(
    (p) => `  <url>
    <loc>${p.loc}</loc>
    <changefreq>${p.changefreq}</changefreq>
    <priority>${p.priority}</priority>
  </url>`,
  )
  .join('\n')}
</urlset>
`

  setHeader(event, 'content-type', 'application/xml; charset=utf-8')
  return body
})
