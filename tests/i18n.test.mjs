import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const storage = new Map()
globalThis.localStorage = {
  getItem: (key) => storage.get(key) ?? null,
  setItem: (key, value) => storage.set(key, String(value)),
}
globalThis.document = { documentElement: { lang: '', dir: '' } }

const [{ default: i18n, allowedLanguages, changeLanguage }, { translateUi, uiResources }, formatters] = await Promise.all([
  import('../src/i18n/index.js'),
  import('../src/i18n/uiText.js'),
  import('../src/i18n/formatters.js'),
])

assert.deepEqual(allowedLanguages, ['en', 'am', 'ti', 'om'])
assert.deepEqual(
  Object.keys(uiResources.en).sort(),
  Object.keys(uiResources.am).sort(),
  'English and Amharic interface catalogs must share keys',
)
assert.deepEqual(Object.keys(uiResources.en).sort(), Object.keys(uiResources.om).sort())
assert.deepEqual(Object.keys(uiResources.en).sort(), Object.keys(uiResources.ti).sort())

const expected = {
  en: 'Products',
  am: 'ምርቶች',
  om: 'Oomishaalee',
  ti: 'ፍርያት',
}
for (const language of allowedLanguages) {
  await changeLanguage(language, 'language-test-user')
  assert.equal(i18n.language, language)
  assert.equal(document.documentElement.lang, language)
  assert.equal(translateUi('Products'), expected[language])
  assert.equal(storage.get('nexora.language'), language)
  assert.equal(storage.get('nexora.userLanguage.language-test-user'), language)
}

assert.match(uiResources.am.text1, /[\u1200-\u137F]/, 'Amharic translations must contain readable Ethiopic Unicode')
assert.match(uiResources.ti.text1, /[\u1200-\u137F]/, 'Tigrinya translations must contain readable Ethiopic Unicode')
assert.equal(uiResources.om.text1, 'Daashboordii', 'Afaan Oromo translation must be available')
for (const locale of ['en', 'am', 'om', 'ti']) {
  assert.ok(Object.values(uiResources[locale]).every((value) => typeof value === 'string' && value.length > 0), `${locale} catalog entries must be present`)
}

const connectedLabels = [
  'Business type', 'Currency', 'Status', 'Address', 'Save company profile', 'Start date', 'Expiry date',
  'Not assigned', 'Movement type', 'Adjustment', 'Increase', 'Decrease', 'Users', 'Assigned business functions',
  'Company profile updated.', 'The company workspace was created.', 'Sales draft created.',
  'Purchase draft created.', 'Report exported as PDF.', 'Platform settings saved.',
  'Posted transactions cannot be overwritten. Create a reversal.',
  'The requested product is no longer available at this warehouse.',
  'This product appears in sales or procurement history. Archive it instead of deleting it.',
  'The sale quantity exceeds the available stock.', 'Enter a debit and credit amount greater than zero.',
]
for (const language of ['am', 'om', 'ti']) {
  await changeLanguage(language)
  for (const label of connectedLabels) {
    assert.notEqual(translateUi(label), label, `${label} must have a ${language} translation`)
  }
  const companyNotice = translateUi('Erkab Store is now Inactive.')
  assert.match(companyNotice, /Erkab Store/, 'Company names in notices must stay unchanged')
  assert.notEqual(companyNotice, 'Erkab Store is now Inactive.')
  assert.notEqual(translateUi('Sale changed to Completed.'), 'Sale changed to Completed.')
  assert.notEqual(translateUi('Purchase price must be a valid non-negative number.'), 'Purchase price must be a valid non-negative number.')
}
await changeLanguage('en')

const pageFiles = []
function collectJsxFiles(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name)
    if (entry.isDirectory()) collectJsxFiles(path)
    else if (entry.isFile() && path.endsWith('.jsx')) pageFiles.push(path)
  }
}
collectJsxFiles('src/pages')
collectJsxFiles('src/components')
await changeLanguage('am')
const missingStaticAttributes = new Set()
const missingTextNodes = new Set()
for (const path of pageFiles) {
  const source = readFileSync(path, 'utf8')
  for (const match of source.matchAll(/\b(?:label|title|description|placeholder|emptyMessage|eyebrow)=["']([^"']+)["']/g)) {
    if (translateUi(match[1]) === match[1]) missingStaticAttributes.add(match[1])
  }
  for (const match of source.matchAll(/>([^<>]+)</g)) {
    const phrase = match[1].trim().replaceAll('&amp;', '&')
    if (phrase && /^[\p{L}]/u.test(phrase) && !/^[a-z_$][\w$]*\.[a-z_$][\w$]*$/i.test(phrase) && /^[\p{L}\p{M}\p{N}\s.,!©&'’·→–—-]+$/u.test(phrase) && translateUi(phrase) === phrase) {
      missingTextNodes.add(phrase)
    }
  }
}
assert.deepEqual(
  [...missingStaticAttributes].filter((phrase) => phrase !== 'SYSTEM ADMIN'),
  [],
  'Every static component label, title, description, placeholder, and empty state must be translated. SYSTEM ADMIN is a demo login identifier and stays unchanged.',
)
assert.deepEqual(
  [...missingTextNodes].filter((phrase) => !['NEXORA', 'Erkab Store', 'Main Branch', 'A', 'CSV', 'PDF', 'Word'].includes(phrase)),
  [],
  'Static JSX interface text must be translated; brand, business names, branch names, and avatar initials stay as data.',
)
await changeLanguage('en')

assert.match(formatters.formatLocaleCurrency(1234.5), /ETB/)
assert.ok(formatters.formatLocaleDate('2026-12-13'))
console.log('i18n language switching, persistence, shared catalog keys and locale formatting passed.')
