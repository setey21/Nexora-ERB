import { useEffect, useState } from 'react'
import { Keyboard, LockKeyhole } from 'lucide-react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import Notification from '../components/ui/Notification'
import { useTranslation } from 'react-i18next'
import LocalizedText from '../components/ui/LocalizedText'
import { translateUi } from '../i18n/uiText'
import LanguageSelector from '../i18n/components/LanguageSelector'

export default function LoginPage() {
  const { t } = useTranslation()
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('SYSTEM ADMIN')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [keyboardOpen, setKeyboardOpen] = useState(false)
  const [keyboardTarget, setKeyboardTarget] = useState('email')

  useEffect(() => {
    document.documentElement.classList.add('login-screen-open')
    document.body.classList.add('login-screen-open')
    return () => {
      document.documentElement.classList.remove('login-screen-open')
      document.body.classList.remove('login-screen-open')
    }
  }, [])

  function appendKeyboardCharacter(character) {
    if (keyboardTarget === 'password') {
      setPassword((value) => value + character)
    } else {
      setEmail((value) => value + character)
    }
  }

  function deleteKeyboardCharacter() {
    if (keyboardTarget === 'password') {
      setPassword((value) => value.slice(0, -1))
    } else {
      setEmail((value) => value.slice(0, -1))
    }
  }

  if (user) return <Navigate replace to="/app/dashboard" />

  async function submit(event) {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await login(email, password)
      navigate(location.state?.from || '/app/dashboard', { replace: true })
    } catch (loginError) {
      setError(loginError.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="login-page relative grid h-[100dvh] min-h-0 overflow-hidden bg-[#173b73] lg:grid-cols-[67%_33%]">
      <section className="relative hidden overflow-hidden px-12 text-white lg:flex lg:flex-col xl:px-24">
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.06) 1px, transparent 1px)',
            backgroundSize: '160px 100%, 160px 160px',
          }}
        />
        <div className="absolute left-12 top-10 flex items-center xl:left-24">
          <span className="grid h-14 w-14 place-items-center rounded-[14px] bg-[#b7f52a] text-[#173b73]">
            <LockKeyhole size={28} strokeWidth={2.6} />
          </span>
          <div className="ml-4">
            <strong className="block text-[64px] leading-none tracking-[0.11em]">NEXORA</strong>
            <p className="mt-5 text-[13px] font-bold tracking-[0.22em] text-slate-200">
              <LocalizedText>SMART BUSINESS &amp; INVENTORY MANAGEMENT</LocalizedText>
            </p>
          </div>
        </div>

        <div className="relative my-auto border-l-4 border-[#b7f52a] pl-8">
          <p className="text-[13px] font-black uppercase tracking-[0.22em] text-[#b7f52a]">
            <LocalizedText>Welcome to</LocalizedText>
          </p>
          <h1 className="mt-3 text-[54px] font-bold leading-none">Erkab Store</h1>
          <p className="mt-4 text-[23px] text-slate-100">Main Branch</p>
        </div>

        <p className="relative mb-12 text-[18px] text-slate-300">
          <LocalizedText>Smarter operations. Clearer decisions.</LocalizedText>
        </p>
      </section>

      <section className="flex items-center justify-center bg-[#173b73] px-5 py-5 sm:px-10 lg:px-10">
        <div className="w-full max-w-[420px] rounded-none border-0 px-2 py-4 sm:px-6">
          <div className="mb-3 flex justify-end">
            <LanguageSelector compact={false} />
          </div>
          <div className="mb-6 text-center text-white">
            <p className="text-[13px] font-black uppercase tracking-[0.22em] text-[#b7f52a]">
              {t('auth.accountAccess')}
            </p>
            <h2 className="mt-2 text-[24px] font-bold">{t('auth.welcomeBack')}</h2>
            <p className="mt-3 text-[16px] text-slate-200">{t('auth.signIn')}</p>
            <div className="mx-auto mt-5 grid h-[96px] w-[96px] place-items-center rounded-full border-[4px] border-white bg-[#b7f52a] text-[42px] font-black text-[#173b73]">
              A
            </div>
          </div>

          {error && <Notification className="mb-4" type="error" message={error} />}

          <form className="space-y-4" onSubmit={submit}>
            <label className="block" htmlFor="email">
              <span className="mb-2 block text-[18px] font-bold text-slate-100">{t('auth.username')}</span>
            </label>
            <Input
              id="email"
              autoComplete="username"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="SYSTEM ADMIN"
              className="!m-0 [&>input]:h-12 [&>input]:text-[16px]"
              onFocus={() => setKeyboardTarget('email')}
              required
            />
            <label className="block" htmlFor="password">
              <span className="mb-2 block text-[18px] font-bold text-slate-100">{t('auth.password')}</span>
            </label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter password"
                className="!m-0 [&>input]:h-12 [&>input]:pr-24 [&>input]:text-[16px]"
                onFocus={() => setKeyboardTarget('password')}
                required
              />
              <button
                aria-label={translateUi(showPassword ? 'Hide password' : 'Show password')}
                className="absolute right-3 top-[2px] h-10 rounded-lg px-3 text-[15px] font-bold text-slate-700"
                onClick={() => setShowPassword((value) => !value)}
                type="button"
              >
                {showPassword ? t('auth.hide') : t('auth.show')}
              </button>
            </div>
            <Button
              className="!h-14 w-full !rounded-xl !border-0 !bg-[#b7f52a] !text-[#173b73] !text-[16px] shadow-[0_12px_25px_rgba(183,245,42,.12)]"
              size="lg"
              type="submit"
              disabled={submitting}
            >
              {submitting ? t('auth.signingIn') : t('auth.login')}
            </Button>
          </form>
        </div>
      </section>

      <div className="pointer-events-none absolute bottom-12 left-1/2 hidden -translate-x-1/2 text-center text-[14px] text-slate-300 lg:block">
        <LocalizedText>Copyright © 2026 NEXORA System. All rights reserved.</LocalizedText>
      </div>
      <button
        aria-label={translateUi('Open on-screen keyboard')}
        className="absolute bottom-6 right-6 grid h-16 w-16 place-items-center rounded-[20px] bg-[#b7f52a] text-[#173b73] shadow-lg"
        onClick={() => setKeyboardOpen((open) => !open)}
        type="button"
      >
        <Keyboard size={26} />
      </button>
      {keyboardOpen && (
        <div className="absolute bottom-24 left-4 right-4 z-20 mx-auto w-auto max-w-[330px] rounded-2xl border border-slate-300 bg-white p-3 shadow-2xl">
          <div className="mb-2 flex justify-end">
            <button
              aria-label={translateUi('Close on-screen keyboard')}
              className="rounded-lg px-2 py-1 text-xs font-bold text-slate-500 hover:bg-slate-100"
              onClick={() => setKeyboardOpen(false)}
              type="button"
            >
              Close
            </button>
          </div>
          <div className="grid grid-cols-10 gap-1">
            {'QWERTYUIOP'.split('').map((character) => (
              <button
                key={character}
                className="h-9 rounded-md bg-slate-100 text-sm font-bold text-slate-700 hover:bg-slate-200"
                onClick={() => appendKeyboardCharacter(character)}
                type="button"
              >
                {character}
              </button>
            ))}
          </div>
          <div className="mt-1 grid grid-cols-9 gap-1">
            {'ASDFGHJKL'.split('').map((character) => (
              <button
                key={character}
                className="h-9 rounded-md bg-slate-100 text-sm font-bold text-slate-700 hover:bg-slate-200"
                onClick={() => appendKeyboardCharacter(character)}
                type="button"
              >
                {character}
              </button>
            ))}
          </div>
          <div className="mt-1 flex gap-1">
            <button
              className="h-9 flex-1 rounded-md bg-slate-100 text-sm font-bold text-slate-700 hover:bg-slate-200"
              onClick={() => appendKeyboardCharacter(' ')}
              type="button"
            >
              <LocalizedText>Space</LocalizedText>
            </button>
            <button
              className="h-9 w-20 rounded-md bg-red-50 text-sm font-bold text-red-700 hover:bg-red-100"
              onClick={deleteKeyboardCharacter}
              type="button"
            >
              Delete
            </button>
          </div>
        </div>
      )}
    </main>
  )
}
