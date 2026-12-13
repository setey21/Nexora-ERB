import { MapPin, Warehouse } from 'lucide-react'
import { useCompany } from '../context/CompanyContext'
import PageHeader from '../components/ui/PageHeader'
import { Card, CardHeader } from '../components/ui/Card'

export default function CompanyProfilePage() {
  const { activeCompany } = useCompany()

  if (!activeCompany) return null

  return (
    <>
      <PageHeader
        eyebrow="Company administration"
        title={activeCompany.name}
        description={`${activeCompany.businessType} · ${activeCompany.subscription} subscription`}
      />
      <div className="grid gap-5 lg:grid-cols-3">
        <Card>
          <CardHeader title="Business profile" description="Company identity" />
          <dl className="space-y-4 p-5 text-sm">
            <div><dt className="text-slate-500">Business type</dt><dd className="mt-1 font-semibold text-slate-900">{activeCompany.businessType}</dd></div>
            <div><dt className="text-slate-500">Currency</dt><dd className="mt-1 font-semibold text-slate-900">{activeCompany.currency}</dd></div>
            <div><dt className="text-slate-500">Status</dt><dd className="mt-1 font-semibold text-slate-900">{activeCompany.status}</dd></div>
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
        <CardHeader title="Enabled modules" description="Modules configured for this business profile" />
        <div className="flex flex-wrap gap-2 p-5">
          {activeCompany.enabledModules.map((module) => (
            <span key={module} className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700">
              {module.replace(/(^|-)(\w)/g, (_, prefix, letter) => `${prefix ? ' ' : ''}${letter.toUpperCase()}`)}
            </span>
          ))}
        </div>
      </Card>
    </>
  )
}
