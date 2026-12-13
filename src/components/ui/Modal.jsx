import { X } from 'lucide-react'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { translateUi } from '../../i18n/uiText'

export default function Modal({ open, title, description, children, onClose }) {
  useTranslation()
  useEffect(() => {
    if (!open) return undefined
    function closeOnEscape(event) {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', closeOnEscape)
    return () => document.removeEventListener('keydown', closeOnEscape)
  }, [open, onClose])

  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/40 p-4" role="presentation">
      <section
        aria-modal="true"
        role="dialog"
        aria-labelledby="modal-title"
        className="modal-panel w-full max-w-lg overflow-auto rounded-xl bg-white shadow-2xl"
      >
        <header className="flex items-start justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <h2 id="modal-title" className="font-bold text-slate-900">{translateUi(title)}</h2>
            {description && <p className="mt-1 text-sm text-slate-500">{translateUi(description)}</p>}
          </div>
          <button aria-label={translateUi('Close')} className="grid h-9 w-9 place-items-center rounded-lg text-slate-500 hover:bg-slate-100" onClick={onClose} type="button">
            <X size={18} />
          </button>
        </header>
        <div className="p-5">{children}</div>
      </section>
    </div>
  )
}
