/**
 * The design copy (services, contact block, facts, approach) is rendered as
 * data, not as translated strings. vue-i18n compiles locale files into message
 * ASTs at build time, so app code reads this plain copy instead. Run this
 * script after editing the locale files: `pnpm --filter @sorriso/web sync:copy`.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const locales = join(here, '..', 'i18n', 'locales')
const out = join(here, '..', 'app', 'data')

function unescape(value) {
  if (typeof value === 'string') return value.replace(/\{'@'\}/g, '@')
  if (Array.isArray(value)) return value.map(unescape)
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, unescape(v)]))
  }
  return value
}

for (const [file, name] of [['ar.json', 'copy.ar.json'], ['en.json', 'copy.en.json']]) {
  const messages = JSON.parse(readFileSync(join(locales, file), 'utf8'))
  writeFileSync(join(out, name), `${JSON.stringify(unescape(messages.s2), null, 2)}\n`)
  console.log(`wrote app/data/${name}`)
}
