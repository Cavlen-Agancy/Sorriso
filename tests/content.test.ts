import assert from 'node:assert/strict'
import test from 'node:test'

import { localizedText } from '../app/utils/content.ts'

test('English copy is preferred over legacy localized copy', () => {
  assert.equal(localizedText('en', { de: 'Legacy label', en: 'Label' }), 'Label')
  assert.equal(localizedText('en', { de: 'Legacy label' }), '')
})

test('Legacy Arabic branch falls back to English', () => {
  assert.equal(localizedText('ar', { ar: 'Legacy Arabic', en: 'Label', de: 'Legacy label' }), 'Legacy Arabic')
  assert.equal(localizedText('ar', { en: 'Label', de: 'Legacy label' }), 'Label')
})

test('unknown and missing locales fall back to English, then the caller fallback', () => {
  assert.equal(localizedText('fr', { de: 'Legacy label', en: 'Label' }), 'Label')
  assert.equal(localizedText(undefined, { de: 'Legacy label' }), '')
  assert.equal(localizedText(null, {}), '')
  assert.equal(localizedText('en', {}, 'Fallback'), 'Fallback')
})

test('localizedText trims stored whitespace', () => {
  assert.equal(localizedText('en', { en: '  Label  ' }), 'Label')
})
