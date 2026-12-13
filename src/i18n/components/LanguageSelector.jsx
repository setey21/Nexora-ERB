import { Languages } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { allowedLanguages, changeLanguage } from '../index'
import { useAuth } from '../../context/AuthContext'

export default function LanguageSelector({ compact = false, className = '' }) {
  const { i18n, t } = useTranslation()
  const { user } = useAuth()

  async function handleChange(event) {
    await changeLanguage(event.target.value, user?.id)
  }

  return (
    <label className={`flex items-center gap-2 ${className}`}>
      {!compact && <Languages aria-hidden="true" size={16} className="text-slate-400" />}
      <span className="sr-only">{t('common.language')}</span>
      <select
        aria-label={t('common.language')}
        className={
          compact
            ? 'h-9 rounded-lg border border-white/20 bg-white/10 px-2 text-xs font-bold text-white outline-none'
            : 'h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none'
        }
        value={i18n.resolvedLanguage || 'en'}
        onChange={handleChange}
      >
        {allowedLanguages.map((language) => (
          <option key={language} value={language} className="text-slate-900">
            {t(`languages.${language}`)}
          </option>
        ))}
      </select>
    </label>
  )
}
