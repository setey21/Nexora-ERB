import { MapPin, Save, Warehouse } from 'lucide-react'
import { useState } from 'react'
import { useCompany } from '../context/CompanyContext'
import PageHeader from '../components/ui/PageHeader'
import { Card, CardHeader } from '../components/ui/Card'
import Input from '../components/ui/Input'
import Button from '../components/ui/Button'
import Notification from '../components/ui/Notification'
import { recordCompanyAudit } from '../services/company/companyAdminService'
import { useAuth } from '../context/AuthContext'
import LocalizedText from '../components/ui/LocalizedText'

export default function CompanyProfilePage() {
  const { activeCompany, updateCompany } = useCompany()
  const { user } = useAuth()
  const [draft, setDraft] = useState(() => ({
    name: activeCompany?.name || '',
    displayName: activeCompany?.displayName || activeCompany?.name || '',
    registrationNumber: activeCompany?.registrationNumber || '',
    address: activeCompany?.address || '',
    phone: activeCompany?.phone || '',
    email: activeCompany?.email || '',
    currency: activeCompany?.currency || 'ETB',
  }))
  const [notice, setNotice] = useState('')

  if (!activeCompany) return null

  async function submitProfile(event) {
    event.preventDefault()
    await updateCompany(activeCompany.id, draft)
    recordCompanyAudit(
      activeCompany.id,
      user.name,
      'Updated company profile',
      'company',
      activeCompany.id,
      draft,
    )
    setNotice('Company profile updated.')
  }

  return (
    <>
      <PageHeader
        eyebrow="Company administration"
        title={activeCompany.name}
        translateTitle={false}
        description={`${activeCompany.businessType} · ${activeCompany.subscription} subscription`}
      />
      {notice && <div className="mb-5"><Notification type="success" message={notice} onDismiss={() => setNotice('')} /></div>}
      <div className="grid gap-5 lg:grid-cols-3">
        <Card>
          <CardHeader title="Business profile" description="Company identity" />
          <dl className="space-y-4 p-5 text-sm">
            <div><dt className="text-slate-500"><LocalizedText>Business type</LocalizedText></dt><dd className="mt-1 font-semibold text-slate-900">{activeCompany.businessType}</dd></div>
            <div><dt className="text-slate-500"><LocalizedText>Currency</LocalizedText></dt><dd className="mt-1 font-semibold text-slate-900">{activeCompany.currency}</dd></div>
            <div><dt className="text-slate-500"><LocalizedText>Status</LocalizedText></dt><dd className="mt-1 font-semibold text-slate-900"><LocalizedText>{activeCompany.status}</LocalizedText></dd></div>
          </dl>
        </Card>
        <Card>
          <CardHeader title="Branches" description="Assigned locations" />
          <div className="space-y-2 p-5">
            {activeCompany.branches.map((branch) => (
              <div key={branch.id} className="flex items-center gap-3 rounded-lg bg-slate-50 px-3 py-2 text-sm">
                <MapPin size={16} className="text-[#12366f]" />
                {branch.name}
              </div>
            ))}
          </div>
        </Card>
        <Card>
          <CardHeader title="Warehouses" description="Stock locations" />
          <div className="space-y-2 p-5">
            {activeCompany.warehouses.map((warehouse) => (
              <div key={warehouse.id} className="flex items-center gap-3 rounded-lg bg-slate-50 px-3 py-2 text-sm">
                <Warehouse size={16} className="text-[#12366f]" />
                {warehouse.name}
              </div>
            ))}
          </div>
        </Card>
      </div>
      <Card className="mt-5">
        <CardHeader title="Company profile" description="Legal and contact information" />
        <form className="grid gap-4 p-5 sm:grid-cols-2" onSubmit={submitProfile}>
          <Input id="legal-name" label="Legal company name" value={draft.name} onChange={(event) => setDraft((current) => ({ ...current, name: event.target.value }))} required />
          <Input id="display-name" label="Display name" value={draft.displayName} onChange={(event) => setDraft((current) => ({ ...current, displayName: event.target.value }))} required />
          <Input id="registration-number" label="Registration number" value={draft.registrationNumber} onChange={(event) => setDraft((current) => ({ ...current, registrationNumber: event.target.value }))} />
          <Input id="company-phone" label="Phone" value={draft.phone} onChange={(event) => setDraft((current) => ({ ...current, phone: event.target.value }))} />
          <Input id="company-email" label="Email" type="email" value={draft.email} onChange={(event) => setDraft((current) => ({ ...current, email: event.target.value }))} />
          <Input id="company-currency" label="Default currency" value={draft.currency} onChange={(event) => setDraft((current) => ({ ...current, currency: event.target.value.toUpperCase() }))} />
          <label className="block sm:col-span-2">
            <span className="mb-2 block text-sm font-semibold text-slate-700"><LocalizedText>Address</LocalizedText></span>
            <textarea
              className="min-h-24 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#173c72]"
              value={draft.address}
              onChange={(event) => setDraft((current) => ({ ...current, address: event.target.value }))}
            />
          </label>
          <div className="sm:col-span-2 flex justify-end">
            <Button type="submit"><Save size={16} /> Save company profile</Button>
          </div>
        </form>
      </Card>
      <Card className="mt-5">
        <CardHeader title="Enabled modules" description="Modules configured for this business profile" />
        <div className="flex flex-wrap gap-2 p-5">
          {activeCompany.enabledModules.map((module) => (
            <span key={module} className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700">
              <LocalizedText>{module.replace(/(^|-)(\w)/g, (_, prefix, letter) => `${prefix ? ' ' : ''}${letter.toUpperCase()}`)}</LocalizedText>
            </span>
          ))}
        </div>
      </Card>
      <Card className="mt-5">
        <CardHeader title="Subscription" description="Current plan and renewal information" />
        <div className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ['Plan', activeCompany.subscriptionPlan || activeCompany.subscription || 'Starter'],
            ['Status', activeCompany.subscriptionStatus || 'Active'],
            ['Start date', activeCompany.subscriptionStart || 'Not assigned'],
            ['Expiry date', activeCompany.subscriptionExpiry || 'Not assigned'],
          ].map(([label, value]) => (
            <div key={label} className="rounded-xl bg-slate-50 p-4">
              <span className="block text-xs text-slate-500"><LocalizedText>{label}</LocalizedText></span>
              <strong className="mt-1 block text-sm text-slate-900">{value}</strong>
            </div>
          ))}
        </div>
      </Card>
    </>
  )
}
