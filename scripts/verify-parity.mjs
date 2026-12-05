// scripts/verify-parity.mjs
// Sanity check for the single English locale file. The app no longer ships a
// second locale, so there is no cross-file key parity to compare.
import fs from 'node:fs'

const en = JSON.parse(fs.readFileSync('i18n/locales/en.json', 'utf8'))

function extractKeys(obj, prefix = '') {
  let keys = []
  for (const [k, v] of Object.entries(obj)) {
    const full = prefix ? `${prefix}.${k}` : k
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      keys = keys.concat(extractKeys(v, full))
    }
    else {
      keys.push(full)
    }
  }
  return keys
}

const enKeys = extractKeys(en).sort()
console.log(`Keys in en.json: ${enKeys.length}`)

const removedKeys = ['nav.switchLanguage', 'common.toggleLanguage', 'salon.reassignWaDe', 'legal.impressumTitle']
const leftovers = removedKeys.filter(k => enKeys.includes(k))
if (leftovers.length) {
  console.log('FAIL: removed locale keys still present:', leftovers)
  process.exit(1)
}

console.log(`PASS: single English locale loaded (${enKeys.length} keys).`)
