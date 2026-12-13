import { forwardRef } from 'react'
import { useTranslation } from 'react-i18next'
import { translateUi } from '../../i18n/uiText'

function localizeChildren(children) {
  if (Array.isArray(children)) return children.map(localizeChildren)
  return typeof children === 'string' ? translateUi(children) : children
}

const variants = {
  primary: 'bg-[#12366f] text-white hover:bg-[#0d2b58] border-[#12366f]',
  secondary: 'bg-white text-slate-700 hover:bg-slate-50 border-slate-200',
  danger: 'bg-red-600 text-white hover:bg-red-700 border-red-600',
  ghost: 'bg-transparent text-slate-700 hover:bg-slate-100 border-transparent',
}

const sizes = {
  sm: 'h-9 px-3 text-sm',
  md: 'h-10 px-4 text-sm',
  lg: 'h-12 px-5 text-base',
}

const Button = forwardRef(function Button(
  { children, variant = 'primary', size = 'md', className = '', type = 'button', ...props },
  ref,
) {
  useTranslation()
  return (
    <button
      ref={ref}
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-lg border font-semibold transition-all duration-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#12366f] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {localizeChildren(children)}
    </button>
  )
})

export default Button
