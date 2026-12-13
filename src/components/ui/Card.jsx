import { useTranslation } from 'react-i18next'
import { translateUi } from '../../i18n/uiText'

export function Card({ children, className = '', ...props }) {
  return (
    <section
      className={`min-w-0 max-w-full rounded-xl border border-slate-200 bg-white shadow-sm ${className}`}
      {...props}
    >
      {children}
    </section>
  )
}

export function CardHeader({ title, description, action, translateTitle = true }) {
  useTranslation()
  return (
    <header className="flex min-w-0 items-start justify-between gap-4 border-b border-slate-100 px-5 py-4">
      <div className="min-w-0">
        <h2 className="break-words text-base font-bold text-slate-900">
          {translateTitle ? translateUi(title) : title}
        </h2>
        {description && <p className="mt-1 break-words text-sm text-slate-500">{translateUi(description)}</p>}
      </div>
      {action}
    </header>
  )
}
