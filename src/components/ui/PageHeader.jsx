import { useTranslation } from 'react-i18next'
import { translateUi } from '../../i18n/uiText'

export default function PageHeader({ eyebrow, title, description, actions, translateTitle = true }) {
  useTranslation()
  return (
    <header className="mb-6 flex min-w-0 flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow && <p className="mb-1 text-xs font-bold uppercase tracking-[0.18em] text-[#12366f]">{translateUi(eyebrow)}</p>}
        <h1 className="break-words text-2xl font-bold tracking-tight text-slate-950">
          {translateTitle ? translateUi(title) : title}
        </h1>
        {description && <p className="mt-1 break-words text-sm text-slate-500">{translateUi(description)}</p>}
      </div>
      {actions && <div className="flex min-w-0 flex-wrap items-center gap-2">{actions}</div>}
    </header>
  )
}
