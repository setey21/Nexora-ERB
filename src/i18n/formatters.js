import i18n from './index.js'

const localeByLanguage = {
  en: 'en-ET',
  am: 'am-ET',
  om: 'om-ET',
  ti: 'ti-ET',
}

function activeLocale() {
  return localeByLanguage[i18n.resolvedLanguage || i18n.language] || localeByLanguage.en
}

export function formatLocaleNumber(value, options = {}) {
  return new Intl.NumberFormat(activeLocale(), options).format(Number(value || 0))
}

export function formatLocaleCurrency(value, currency = 'ETB') {
  return new Intl.NumberFormat(activeLocale(), {
    style: 'currency',
    currency,
    currencyDisplay: 'code',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(value || 0))
}

export function formatLocaleDate(value, options = {}) {
  if (!value) return '—'
  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat(activeLocale(), options).format(date)
}
