import { Building2, BriefcaseBusiness, Hash, MapPin, Phone, ShieldCheck, Warehouse } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useCompany } from '../context/CompanyContext'
import PageHeader from '../components/ui/PageHeader'
import { Card, CardHeader } from '../components/ui/Card'
import { getEmployeeProfile } from '../services/dashboard/employeeDashboardService'
import LocalizedText from '../components/ui/LocalizedText'

export default function MyProfilePage() {
  const { user } = useAuth()
  const { activeCompany } = useCompany()
  const profile = getEmployeeProfile(user, activeCompany)

  return (
    <>
      <PageHeader
        eyebrow="Employee workspace"
        title="My Profile"
        description="Your authorized business identity and access summary."
      />
      <div className="grid gap-5 lg:grid-cols-[280px_minmax(0,1fr)]">
        <Card className="p-6">
          <div className="flex flex-col items-center text-center">
            <span className="grid h-20 w-20 place-items-center rounded-full bg-[#b7f52a] text-2xl font-black text-[#14283F]">
              {profile.name
                .split(' ')
                .map((part) => part[0])
                .join('')
                .slice(0, 2)}
            </span>
            <strong className="mt-4 break-words text-lg text-slate-950">{profile.name}</strong>
            <span className="mt-1 text-sm font-semibold text-[#173c72]"><LocalizedText>{profile.role}</LocalizedText></span>
            <span className="mt-2 break-all text-xs text-slate-500">{profile.email}</span>
          </div>
          <Card className="mt-5">
            <CardHeader title="Personal information" description="Employee account and employment details" />
            <div className="grid gap-4 p-5 sm:grid-cols-2 xl:grid-cols-4">
              <div className="rounded-xl bg-slate-50 p-4">
                <Hash size={18} className="text-[#173c72]" />
                <span className="mt-3 block text-xs text-slate-500"><LocalizedText>Employee ID</LocalizedText></span>
                <strong className="mt-1 block text-sm text-slate-900">{profile.employeeId}</strong>
              </div>
              <div className="rounded-xl bg-slate-50 p-4">
                <BriefcaseBusiness size={18} className="text-[#173c72]" />
                <span className="mt-3 block text-xs text-slate-500"><LocalizedText>Department</LocalizedText></span>
                <strong className="mt-1 block text-sm text-slate-900">{profile.department}</strong>
              </div>
              <div className="rounded-xl bg-slate-50 p-4">
                <Phone size={18} className="text-[#173c72]" />
                <span className="mt-3 block text-xs text-slate-500"><LocalizedText>Phone</LocalizedText></span>
                <strong className="mt-1 block text-sm text-slate-900">{profile.phone}</strong>
              </div>
              <div className="rounded-xl bg-slate-50 p-4">
                <ShieldCheck size={18} className="text-[#173c72]" />
                <span className="mt-3 block text-xs text-slate-500"><LocalizedText>Account status</LocalizedText></span>
                <strong className="mt-1 block text-sm text-emerald-700"><LocalizedText>{profile.status}</LocalizedText></strong>
              </div>
            </div>
          </Card>
        </Card>
        <Card>
          <CardHeader title="Workspace assignment" description="Business and location access" />
          <div className="grid gap-4 p-5 sm:grid-cols-2">
            <div className="rounded-xl bg-slate-50 p-4">
              <Building2 size={18} className="text-[#173c72]" />
              <span className="mt-3 block text-xs text-slate-500"><LocalizedText>Business</LocalizedText></span>
              <strong className="mt-1 block text-sm text-slate-900">{activeCompany?.name}</strong>
              <span className="mt-1 block text-xs text-slate-500">{activeCompany?.businessType}</span>
            </div>
            <div className="rounded-xl bg-slate-50 p-4">
              <MapPin size={18} className="text-[#173c72]" />
              <span className="mt-3 block text-xs text-slate-500"><LocalizedText>Assigned branch</LocalizedText></span>
              <strong className="mt-1 block text-sm text-slate-900">{profile.branchName}</strong>
            </div>
            <div className="rounded-xl bg-slate-50 p-4 sm:col-span-2">
              <Warehouse size={18} className="text-[#173c72]" />
              <span className="mt-3 block text-xs text-slate-500"><LocalizedText>Assigned warehouses</LocalizedText></span>
              <strong className="mt-1 block text-sm text-slate-900">
                {profile.warehouseNames.join(', ') || <LocalizedText>Not assigned</LocalizedText>}
              </strong>
            </div>
          </div>
        </Card>
      </div>
      <Card className="mt-5">
        <CardHeader title="Assigned functions" description="Modules visible in this workspace" />
        <div className="flex flex-wrap gap-2 p-5">
          {profile.functions.map((functionName) => (
            <span
              key={functionName}
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700"
            >
              <ShieldCheck size={13} className="text-[#173c72]" />
              <LocalizedText>{functionName}</LocalizedText>
            </span>
          ))}
        </div>
      </Card>
      <Card className="mt-5">
        <CardHeader title="Permission summary" description="Authorized actions for assigned functions" />
        <div className="grid gap-4 p-5 md:grid-cols-2">
          {profile.functions.map((functionName) => (
            <div key={functionName} className="rounded-xl border border-slate-200 p-4">
              <strong className="block text-sm text-slate-900"><LocalizedText>{functionName}</LocalizedText></strong>
              <div className="mt-3 flex flex-wrap gap-2">
                {(profile.permissions[functionName] || []).map((permission) => (
                  <span
                    key={permission}
                    className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-[#173c72]"
                  >
                    <LocalizedText>{permission}</LocalizedText>
                  </span>
                ))}
                {(profile.permissions[functionName] || []).length === 0 && (
                  <span className="text-xs text-slate-500"><LocalizedText>No actions assigned</LocalizedText></span>
                )}
              </div>
            </div>
          ))}
        </div>
      </Card>
    </>
  )
}
