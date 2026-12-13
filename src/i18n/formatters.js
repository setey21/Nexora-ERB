import i18n from './index'

export function formatLocaleNumber(value, options = {}) {
  const locale = i18n.language === 'am' ? 'am-ET' : i18n.language === 'ti' ? 'ti-ET' : i18n.language === 'om' ? 'om-ET' : 'en-US'
  return new Intl.NumberFormat(locale, options).format(Number(value || 0))
}

export function formatLocaleCurrency(value, currency = 'ETB') {
  const locale = i18n.language === 'am' ? 'am-ET' : i18n.language === 'ti' ? 'ti-ET' : i18n.language === 'om' ? 'om-ET' : 'en-US'
  return `${new Intl.NumberFormat(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number(value || 0))} ${currency}`
}

export function formatLocaleDate(value, options = {}) {
  if (!value) return '—'
  const locale = i18n.language === 'am' ? 'am-ET' : i18n.language === 'ti' ? 'ti-ET' : i18n.language === 'om' ? 'om-ET' : 'en-US'
  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat(locale, options).format(date)
}
