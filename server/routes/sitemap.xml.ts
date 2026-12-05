// Dynamically generated XML sitemap of public static pages.
export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event)
  const origin = getRequestURL(event).origin
  const base = (config.public.siteUrl as string) || origin

  const esc = (v: string) => v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  const iso = (d: Date) => d.toISOString().split('T')[0]
  const today = iso(new Date())

  const statics: { loc: string, changefreq: string, priority: string }[] = [
    { loc: '/', changefreq: 'daily', priority: '1.0' },
    { loc: '/services', changefreq: 'weekly', priority: '0.8' },
    // Guest booking/token flows are intentionally excluded (not indexable content).
  ]

  const urls: string[] = []
  for (const s of statics) {
    urls.push(`  <url><loc>${esc(base + s.loc)}</loc><lastmod>${today}</lastmod><changefreq>${s.changefreq}</changefreq><priority>${s.priority}</priority></url>`)
  }

  setHeader(event, 'content-type', 'application/xml; charset=utf-8')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>`
})
