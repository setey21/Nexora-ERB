import { useTranslation } from 'react-i18next'
import { translateUi } from '../../i18n/uiText'

export default function EmptyState({ icon: Icon, title, description, action }) {
  useTranslation()
  return (
    <div className="flex min-h-48 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 px-6 text-center">
      {Icon && (
        <span className="mb-3 grid h-11 w-11 place-items-center rounded-full bg-white text-[#12366f] shadow-sm">
          <Icon aria-hidden="true" size={20} />
        </span>
      )}
      <h3 className="text-sm font-bold text-slate-900">{translateUi(title)}</h3>
      {description && <p className="mt-1 max-w-md text-sm text-slate-500">{translateUi(description)}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}
