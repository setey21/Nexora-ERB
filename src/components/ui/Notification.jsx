import { CheckCircle2, CircleAlert, Info, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { translateUi } from '../../i18n/uiText'

const styles = {
  success: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  error: 'border-red-200 bg-red-50 text-red-800',
  info: 'border-blue-200 bg-blue-50 text-blue-800',
}

const icons = { success: CheckCircle2, error: CircleAlert, info: Info }

export default function Notification({ type = 'info', title, message, onDismiss, className = '' }) {
  useTranslation()
  const Icon = icons[type]
  return (
    <div className={`flex items-start gap-3 rounded-lg border px-4 py-3 ${styles[type]} ${className}`} role={type === 'error' ? 'alert' : 'status'}>
      <Icon aria-hidden="true" className="mt-0.5 shrink-0" size={18} />
      <div className="min-w-0 flex-1">
        {title && <strong className="block text-sm">{translateUi(title)}</strong>}
        {message && <p className="mt-0.5 text-sm opacity-90">{translateUi(message)}</p>}
      </div>
      {onDismiss && (
        <button aria-label={translateUi('Close')} className="rounded p-1 opacity-70 hover:opacity-100" onClick={onDismiss} type="button">
          <X size={16} />
        </button>
      )}
    </div>
  )
}
