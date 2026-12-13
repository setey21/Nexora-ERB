import { useState } from 'react'
import i18n from '../i18n'
import PageHeader from '../components/ui/PageHeader'
import { Card, CardHeader } from '../components/ui/Card'
import Input from '../components/ui/Input'
import Button from '../components/ui/Button'
import Notification from '../components/ui/Notification'

export default function SettingsPage() {
  const [language, setLanguage] = useState(i18n.language)
  const [currency, setCurrency] = useState(localStorage.getItem('nexora.currency') || 'ETB')
  const [notice, setNotice] = useState('')

  function submit(event) {
    event.preventDefault()
    i18n.changeLanguage(language)
    localStorage.setItem('nexora.language', language)
    localStorage.setItem('nexora.currency', currency)
    setNotice('Settings saved on this device.')
  }

  return (
    <>
      <PageHeader eyebrow="Company settings" title="Settings" description="Configure language, currency, and workspace preferences." />
      {notice && <div className="mb-5"><Notification type="success" message={notice} onDismiss={() => setNotice('')} /></div>}
      <Card>
        <CardHeader title="Regional and workspace settings" description="International configuration for the active company" />
        <form className="grid gap-5 p-5 sm:grid-cols-2" onSubmit={submit}>
          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-slate-700">Language</span>
            <select
              className="h-11 w-full rounded-lg border border-slate-300 px-3 text-sm"
              value={language}
              onChange={(event) => setLanguage(event.target.value)}
            >
              <option value="en">English</option>
              <option value="am">Amharic</option>
              <option value="om">Afaan Oromo</option>
              <option value="ti">Tigrinya</option>
            </select>
          </label>
          <Input
            id="currency"
            label="Currency"
            value={currency}
            onChange={(event) => setCurrency(event.target.value.toUpperCase())}
            hint="Use an international three-letter currency code."
          />
          <div className="sm:col-span-2 flex justify-end">
            <Button type="submit">Save changes</Button>
          </div>
        </form>
      </Card>
    </>
  )
}
