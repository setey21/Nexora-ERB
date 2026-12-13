import { forwardRef } from 'react'
import { useTranslation } from 'react-i18next'
import { translateUi } from '../../i18n/uiText'

const Input = forwardRef(function Input(
  { label, error, hint, id, className = '', required, ...props },
  ref,
) {
  useTranslation()
  const messageId = id ? `${id}-message` : undefined
  return (
    <label className={`block ${className}`} htmlFor={id}>
      {label && (
        <span className="mb-2 block text-sm font-semibold text-slate-700">
          {translateUi(label)}
          {required && <span className="ml-1 text-red-600">*</span>}
        </span>
      )}
      <input
        ref={ref}
        id={id}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={error || hint ? messageId : undefined}
        className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#12366f] focus:ring-2 focus:ring-[#12366f]/15"
        {...props}
        placeholder={translateUi(props.placeholder)}
      />
      {(error || hint) && (
        <span
          id={messageId}
          className={`mt-1.5 block text-xs ${error ? 'text-red-600' : 'text-slate-500'}`}
        >
          {translateUi(error || hint)}
        </span>
      )}
    </label>
  )
})

export default Input
