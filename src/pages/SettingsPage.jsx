import { useEffect, useState } from 'react'
import i18n, { changeLanguage } from '../i18n/index'
import { useTranslation } from 'react-i18next'
import PageHeader from '../components/ui/PageHeader'
import { Card, CardHeader } from '../components/ui/Card'
import Input from '../components/ui/Input'
import Button from '../components/ui/Button'
import Notification from '../components/ui/Notification'
import { useAuth } from '../context/AuthContext'
import LocalizedOption from '../components/ui/LocalizedOption'

export default function SettingsPage() {
  const { t } = useTranslation()
  const { user } = useAuth()
  const [language, setLanguage] = useState(i18n.language)
  const [currency, setCurrency] = useState(localStorage.getItem('nexora.currency') || 'ETB')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    const syncLanguage = (nextLanguage) => setLanguage(nextLanguage)
    i18n.on('languageChanged', syncLanguage)
    return () => i18n.off('languageChanged', syncLanguage)
  }, [])

  async function submit(event) {
    event.preventDefault()
    await changeLanguage(language, user?.id)
    localStorage.setItem('nexora.currency', currency)
    setNotice(t('settingsPage.saved'))
  }

  return (
    <>
      <PageHeader eyebrow={t('settingsPage.eyebrow')} title={t('settingsPage.title')} description={t('settingsPage.description')} />
      {notice && <div className="mb-5"><Notification type="success" message={notice} onDismiss={() => setNotice('')} /></div>}
      <Card>
        <CardHeader title={t('settingsPage.languageTitle')} description={t('settingsPage.languageDescription')} />
        <form className="grid gap-5 p-5 sm:grid-cols-2" onSubmit={submit}>
          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-slate-700">{t('common.language')}</span>
            <select
              className="h-11 w-full rounded-lg border border-slate-300 px-3 text-sm"
              value={language}
              onChange={(event) => setLanguage(event.target.value)}
            >
              <LocalizedOption value="en">{t('languages.en')}</LocalizedOption>
              <LocalizedOption value="am">{t('languages.am')}</LocalizedOption>
              <LocalizedOption value="om">{t('languages.om')}</LocalizedOption>
              <LocalizedOption value="ti">{t('languages.ti')}</LocalizedOption>
            </select>
          </label>
          <Input
            id="currency"
            label={t('common.currency')}
            value={currency}
            onChange={(event) => setCurrency(event.target.value.toUpperCase())}
            hint="Use an international three-letter currency code."
          />
          <div className="sm:col-span-2 flex justify-end">
            <Button type="submit">{t('common.save')}</Button>
          </div>
        </form>
      </Card>
    </>
  )
}
