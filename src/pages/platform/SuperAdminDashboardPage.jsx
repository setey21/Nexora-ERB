import { useMemo } from 'react'
import { Building2, CreditCard, ShieldCheck, Users, CircleAlert, Activity } from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useCompany } from '../../context/CompanyContext'
import { platformAdminService } from '../../services/platform/platformAdminService'
import PageHeader from '../../components/ui/PageHeader'
import { Card, CardHeader } from '../../components/ui/Card'
import { translateUi } from '../../i18n/uiText'
import { formatLocaleDate } from '../../i18n/formatters'

export default function SuperAdminDashboardPage() {
  const { companies } = useCompany()
  const platform = platformAdminService.getState()

  const metrics = useMemo(() => {
    const active = companies.filter((company) => company.status === 'Active').length
    const suspended = companies.filter((company) => company.status === 'Suspended').length
    const trial = companies.filter((company) => company.subscriptionStatus === 'Trial').length
    const subscriptions = companies.filter((company) => company.subscriptionStatus === 'Active').length
    const expired = companies.filter((company) => company.subscriptionStatus === 'Expired').length
    return { active, suspended, trial, subscriptions, expired }
  }, [companies])

  const cards = [
    { label: 'Total Companies', value: companies.length, icon: Building2, tone: 'lime' },
    { label: 'Active Companies', value: metrics.active, icon: ShieldCheck, tone: 'blue' },
    { label: 'Suspended Companies', value: metrics.suspended, icon: CircleAlert, tone: 'amber' },
    { label: 'Trial Companies', value: metrics.trial, icon: Activity, tone: 'blue' },
    { label: 'Active Subscriptions', value: metrics.subscriptions, icon: CreditCard, tone: 'lime' },
    { label: 'Expired Subscriptions', value: metrics.expired, icon: CreditCard, tone: 'amber' },
    { label: 'Platform Users', value: platform.users.length, icon: Users, tone: 'blue' },
  ]

  const chartData = [
    { name: 'Starter', value: companies.filter((company) => company.subscription === 'Starter').length },
    { name: 'Professional', value: companies.filter((company) => company.subscription === 'Professional').length },
    { name: 'Enterprise', value: companies.filter((company) => company.subscription === 'Enterprise').length },
  ]

  return (
    <>
      <PageHeader
        eyebrow="NEXORA platform administration"
        title="Platform Dashboard"
        description="Company, subscription, user, and platform activity overview."
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ label, value, icon: Icon, tone }) => (
          <Card className="nexora-enter p-5 transition duration-300 hover:-translate-y-1 hover:shadow-lg" key={label}>
            <span
              className={`grid h-10 w-10 place-items-center rounded-lg ${
                tone === 'lime'
                  ? 'bg-[#b7f52a] text-[#14283F]'
                  : tone === 'amber'
                    ? 'bg-amber-50 text-amber-700'
                    : 'bg-blue-50 text-[#173c72]'
              }`}
            >
              <Icon size={18} />
            </span>
            <p className="mt-4 text-sm text-slate-500">{translateUi(label)}</p>
            <strong className="mt-1 block text-2xl text-slate-950">{value}</strong>
          </Card>
        ))}
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(300px,.6fr)]">
        <Card>
          <CardHeader title="Companies by subscription" description="Configured company subscription mix" />
          <div className="h-72 p-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid stroke="#e2e8f0" strokeDasharray="4 4" />
                <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="value" name="Companies" fill="#14283F" radius={[6, 6, 0, 0]} isAnimationActive animationDuration={900} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <CardHeader title="Recent platform activity" description="Sensitive and operational actions" />
          <div className="space-y-3 p-5">
            {platform.audit.slice(0, 5).map((item) => (
              <div key={item.id} className="rounded-xl border border-slate-200 p-3">
                <strong className="block text-sm text-slate-900">{item.action}</strong>
                <span className="mt-1 block text-xs text-slate-500">{item.target}</span>
                <span className="mt-2 block text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                  {item.result} · {formatLocaleDate(item.date, { dateStyle: 'medium', timeStyle: 'short' })}
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </>
  )
}
