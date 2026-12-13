import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { translateUi } from '../i18n/uiText'
import { formatLocaleCurrency, formatLocaleDate, formatLocaleNumber } from '../i18n/formatters'
import {
  Building2,
  Package,
  ShoppingCart,
  Users,
  Calculator,
  Warehouse,
  ArrowUpRight,
  ReceiptText,
  CircleDollarSign,
  ShieldCheck,
} from 'lucide-react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useAuth } from '../context/AuthContext'
import { useCompany } from '../context/CompanyContext'
import { dashboardService } from '../services/dashboard/dashboardService'
import { inventoryService } from '../services/inventory/inventoryService'
import { coreDataService } from '../services/core/coreDataService'
import {
  getActiveBusiness,
  getDashboardSummary,
  getEmployeeProfile,
  getPendingTasks,
  getRecentActivities,
} from '../services/dashboard/employeeDashboardService'
import PageHeader from '../components/ui/PageHeader'
import { Card, CardHeader } from '../components/ui/Card'
import EmptyState from '../components/ui/EmptyState'
import SuperAdminDashboardPage from './platform/SuperAdminDashboardPage'
import {
  getCompanyAdminSummary,
  getCompanyAudit,
  getCompanyNotifications,
} from '../services/company/companyAdminService'
import { getPendingApprovalCount } from '../services/manager/managerApprovalService'

export default function DashboardPage() {
  const { t } = useTranslation()
  const { user } = useAuth()
  const { companies, activeCompany } = useCompany()
  const [dashboardData, setDashboardData] = useState({})
  const [companySummary, setCompanySummary] = useState(null)
  const [companyNotifications, setCompanyNotifications] = useState([])
  const [companyAudit, setCompanyAudit] = useState([])
  const liveInventory = useMemo(
    () => inventoryService.getSummary(activeCompany?.id, activeCompany?.warehouses || []),
    [activeCompany?.id, activeCompany?.warehouses],
  )
  const liveSales = useMemo(
    () =>
      activeCompany?.id
        ? coreDataService.list(activeCompany.id, 'sales')
        : [],
    [activeCompany?.id],
  )
  const liveProcurement = useMemo(
    () =>
      activeCompany?.id
        ? coreDataService.list(activeCompany.id, 'procurement')
        : [],
    [activeCompany?.id],
  )
  const liveAccounting = useMemo(
    () =>
      activeCompany?.id
        ? coreDataService.list(activeCompany.id, 'accounting')
        : [],
    [activeCompany?.id],
  )
  const employeeProfile = useMemo(
    () => getEmployeeProfile(user, activeCompany),
    [activeCompany, user],
  )
  const employeeBusiness = useMemo(
    () => getActiveBusiness(activeCompany),
    [activeCompany],
  )
  const employeeSummary = useMemo(
    () => getDashboardSummary(user, activeCompany),
    [activeCompany, user],
  )
  const employeeTasks = useMemo(
    () => getPendingTasks(user, activeCompany),
    [activeCompany, user],
  )
  const employeeActivities = useMemo(
    () => getRecentActivities(user, activeCompany),
    [activeCompany, user],
  )
  const isSuperAdmin = user.role === 'SUPER_ADMIN'

  useEffect(() => {
    let active = true
    if (activeCompany) {
      dashboardService.getDashboard(activeCompany.id).then((data) => {
        if (active) setDashboardData(data)
      })
    }
    return () => {
      active = false
    }
  }, [activeCompany])

  useEffect(() => {
    let active = true
    if (user.role === 'COMPANY_ADMIN' && activeCompany) {
      getCompanyAdminSummary(activeCompany.id, activeCompany).then((summary) => {
        if (active) setCompanySummary(summary)
      })
      setCompanyNotifications(getCompanyNotifications(activeCompany.id))
      setCompanyAudit(getCompanyAudit(activeCompany.id))
    }
    return () => {
      active = false
    }
  }, [activeCompany, user.role])

  const cards = useMemo(() => {
    if (isSuperAdmin) {
      return [
        { label: 'Companies', value: String(companies.length), icon: Building2, tone: 'blue' },
        {
          label: 'Active companies',
          value: String(companies.filter((item) => item.status === 'Active').length),
          icon: Building2,
          tone: 'lime',
        },
        { label: 'Platform users', value: '4', icon: Users, tone: 'blue' },
      ]
    }

    if (user.role === 'COMPANY_ADMIN' && companySummary) {
      return [
        { label: 'Total employees', value: String(companySummary.totalEmployees), icon: Users, tone: 'lime' },
        { label: 'Active employees', value: String(companySummary.activeEmployees), icon: ShieldCheck, tone: 'blue' },
        { label: 'Departments', value: String(companySummary.departments), icon: Building2, tone: 'blue' },
        { label: 'Branches', value: String(companySummary.branches), icon: Building2, tone: 'lime' },
        { label: 'Warehouses', value: String(companySummary.warehouses), icon: Warehouse, tone: 'blue' },
        { label: 'Pending approvals', value: String(companySummary.pendingApprovals), icon: ReceiptText, tone: 'amber' },
      ]
    }

    if (user.role === 'MANAGER') {
      const pendingApprovals = getPendingApprovalCount(activeCompany?.id, user)
      return [
        { label: 'Pending approvals', value: String(pendingApprovals), icon: ReceiptText, tone: 'lime' },
        { label: 'Assigned scope', value: user.scope || 'Company', icon: Building2, tone: 'blue' },
        { label: 'Approval limit', value: formatLocaleCurrency(user.apapprovalLimit || user.approvalLimit || 0), icon: Calculator, tone: 'amber' },
        { label: 'Assigned functions', value: String(user.functions?.length || 0), icon: ShieldCheck, tone: 'blue' },
      ]
    }

    const functionCards = []
    if (user.functions?.includes('Sales') && dashboardData.sales) {
      const completedSales = liveSales
        .filter((item) => item.status === 'Completed')
        .reduce((sum, item) => sum + Number(item.total || 0), 0)
      functionCards.push(
        { label: 'Completed sales', value: formatLocaleCurrency(completedSales), icon: ShoppingCart, tone: 'lime' },
        { label: 'Sales transactions', value: String(liveSales.length), icon: ShoppingCart, tone: 'blue' },
        { label: 'Returned sales', value: String(liveSales.filter((item) => item.status === 'Returned').length), icon: ReceiptText, tone: 'amber' },
      )
    }
    if (user.functions?.includes('Inventory') && dashboardData.inventory) {
      functionCards.push(
        { label: 'Stock balance', value: `${formatLocaleNumber(employeeSummary.stockBalance || 0)} units`, icon: Package, tone: 'lime' },
        { label: 'Stock value', value: formatLocaleCurrency(employeeSummary.stockValue || 0), icon: Calculator, tone: 'blue' },
        { label: 'Low stock items', value: String(employeeSummary.lowStockItems || 0), icon: Warehouse, tone: 'amber' },
        { label: 'Pending store requests', value: String(employeeSummary.pendingStoreRequests || 0), icon: ReceiptText, tone: 'blue' },
      )
    }
    if (user.functions?.includes('Procurement')) {
      const openOrders = liveProcurement.filter(
        (item) => !['Completed', 'Cancelled'].includes(item.status),
      )
      functionCards.push({
        label: 'Open purchase orders',
        value: String(openOrders.length),
        icon: ReceiptText,
        tone: 'blue',
      })
      if (functionCards.length < 4) {
        functionCards.push({
          label: 'Received goods',
          value: `${formatLocaleNumber(liveProcurement
            .reduce((sum, item) => sum + Number(item.receivedQuantity || 0), 0))} units`,
          icon: Package,
          tone: 'lime',
        })
      }
    }
    if (user.functions?.includes('Accounting') && dashboardData.accounting) {
      const postedEntries = liveAccounting.filter((item) => item.status === 'Posted')
      const receivables = postedEntries.reduce(
        (sum, item) => sum + Number(item.debit || 0),
        0,
      )
      const payables = postedEntries.reduce(
        (sum, item) => sum + Number(item.credit || 0),
        0,
      )
      functionCards.push(
        { label: 'Posted entries', value: String(postedEntries.length), icon: Calculator, tone: 'lime' },
        { label: 'Receivables', value: formatLocaleCurrency(receivables), icon: CircleDollarSign, tone: 'blue' },
        { label: 'Payables', value: formatLocaleCurrency(payables), icon: ReceiptText, tone: 'amber' },
      )
    }
    if (functionCards.length === 0) {
      functionCards.push({
        label: 'Company',
        value: activeCompany?.name || '—',
        icon: Building2,
        tone: 'blue',
      })
    }
    return functionCards
  }, [
    activeCompany,
    companies,
    dashboardData,
    employeeSummary,
    companySummary,
    isSuperAdmin,
    liveAccounting,
    liveProcurement,
    liveSales,
    user.functions,
    user,
    user.role,
  ])

  const hasSalesChart =
    user.role === 'COMPANY_ADMIN' ||
    (user.functions?.includes('Sales') && dashboardData.sales?.trend?.length)

  if (isSuperAdmin) {
    return <SuperAdminDashboardPage />
  }

  return (
    <>
      <PageHeader
        eyebrow={isSuperAdmin ? 'Platform dashboard' : 'Company workspace'}
        title={`${t('workspace.welcome')}, ${user.name}`}
        description={
          isSuperAdmin
            ? 'Monitor companies and platform activity.'
            : `${activeCompany?.name || 'Company'} · ${activeCompany?.businessType || 'Business'}`
        }
      />
      {user.role === 'EMPLOYEE' && employeeProfile && employeeBusiness && (
        <Card className="nexora-enter mb-5 p-5">
          <div className="flex min-w-0 flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-4">
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-[#b7f52a] text-xl font-black text-[#14283F]">
                {employeeProfile.name
                  .split(' ')
                  .map((part) => part[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase()}
              </span>
              <div className="min-w-0">
                <strong className="block break-words text-lg text-slate-950">{employeeProfile.name}</strong>
                <p className="mt-0.5 break-words text-sm font-semibold text-[#173c72]">
                  {employeeProfile.role}
                </p>
                <p className="mt-1 break-words text-sm text-slate-500">
                  {employeeBusiness.name} · {employeeBusiness.businessType}
                </p>
              </div>
            </div>
            <div className="grid min-w-0 grid-cols-2 gap-3 sm:min-w-[260px]">
              <div className="rounded-lg bg-slate-50 px-3 py-2">
                <span className="block text-xs text-slate-500">{translateUi('Branch')}</span>
                <strong className="mt-1 block text-sm text-slate-800">
                  {employeeProfile.branchName}
                </strong>
              </div>
              <div className="rounded-lg bg-slate-50 px-3 py-2">
                <span className="block text-xs text-slate-500">{translateUi('Warehouse')}</span>
                <strong className="mt-1 block text-sm text-slate-800">
                  {employeeProfile.warehouseNames[0] || 'Not assigned'}
                </strong>
              </div>
            </div>
          </div>
        </Card>
      )}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ label, value, icon: Icon, tone }, index) => (
          <Card
            className="nexora-enter p-5 transition duration-300 hover:-translate-y-1 hover:shadow-lg"
            key={label}
            style={{ animationDelay: `${index * 70}ms` }}
          >
            <span
              className={`grid h-10 w-10 place-items-center rounded-lg ${
                tone === 'lime'
                  ? 'bg-[#b7f52a] text-[#14283F]'
                  : tone === 'amber'
                    ? 'bg-amber-50 text-amber-700'
                    : 'bg-blue-50 text-[#12366f]'
              }`}
            >
              <Icon size={19} />
            </span>
            <p className="mt-5 text-sm text-slate-500">{translateUi(label)}</p>
            <strong className="mt-1 block text-2xl text-slate-950">{value}</strong>
          </Card>
        ))}
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(280px,.7fr)]">
        {user.role === 'MANAGER' ? (
          <Card>
            <CardHeader title="Manager actions" description="Your assigned approval and operational workspace" />
            <div className="space-y-3 p-5">
              <a
                href="/app/manager/approvals"
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-4 transition hover:-translate-y-0.5 hover:border-[#173c72]/30 hover:shadow-md"
              >
                <div>
                  <strong className="block text-sm text-slate-900">{translateUi('Approval Inbox')}</strong>
                  <span className="mt-1 block text-xs text-slate-500">
                    {translateUi('Review transactions within your scope and approval limit')}
                  </span>
                </div>
                <ArrowUpRight size={17} className="shrink-0 text-[#173c72]" />
              </a>
            </div>
          </Card>
        ) : user.role === 'COMPANY_ADMIN' ? (
          <Card>
            <CardHeader title="Company activity" description="Recent tenant administration and operations" />
            <div className="space-y-3 p-5">
              {companyAudit.length > 0 ? (
                companyAudit.slice(0, 6).map((item) => (
                  <div key={item.id} className="rounded-xl border border-slate-200 p-3">
                    <strong className="block text-sm text-slate-900">{item.action}</strong>
                    <span className="mt-1 block text-xs text-slate-500">
                      {item.actor} · {item.recordType} {item.recordId}
                    </span>
                    <span className="mt-2 block text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                      {formatLocaleDate(item.timestamp, { dateStyle: 'medium', timeStyle: 'short' })}
                    </span>
                  </div>
                ))
              ) : (
                <EmptyState title="No recent activity" description="Tenant activity will appear here as company actions are recorded." />
              )}
            </div>
          </Card>
        ) : user.role === 'EMPLOYEE' && employeeTasks.length > 0 ? (
          <Card>
            <CardHeader title="Pending tasks" description="Work assigned to this employee workspace" />
            <div className="space-y-3 p-5">
              {employeeTasks.map((task) => (
                <a
                  key={task.id}
                  href={task.to}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-4 transition hover:-translate-y-0.5 hover:border-[#173c72]/30 hover:shadow-md"
                >
                  <div>
                    <strong className="block text-sm text-slate-900">{task.title}</strong>
                    <span className="mt-1 block text-xs text-slate-500">{task.detail}</span>
                  </div>
                  <ArrowUpRight size={17} className="shrink-0 text-[#173c72]" />
                </a>
              ))}
            </div>
          </Card>
        ) : hasSalesChart && dashboardData.sales?.trend ? (
          <Card>
            <CardHeader
              title="Sales overview"
              description="Recent sales trend for this company"
              action={
                <span className="flex items-center gap-1 text-xs font-bold text-emerald-700">
                  <ArrowUpRight size={14} />
                  Current period
                </span>
              }
            />
            <div className="h-72 p-4">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={dashboardData.sales.trend}>
                  <defs>
                    <linearGradient id="salesFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#173c72" stopOpacity={0.22} />
                      <stop offset="95%" stopColor="#173c72" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#e2e8f0" strokeDasharray="4 4" />
                  <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                  <Tooltip formatter={(value) => [formatLocaleCurrency(value), translateUi('Sales')]} />
                  <Area type="monotone" dataKey="amount" stroke="#173c72" strokeWidth={3} fill="url(#salesFill)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>
        ) : (
          <Card>
            <CardHeader title="Workspace overview" description="Information authorized for this account" />
            <div className="p-5">
              <EmptyState
                title="No dashboard trend assigned"
                description="This account has no chart-enabled function."
              />
            </div>
          </Card>
        )}

        <Card>
          <CardHeader
            title={user.role === 'COMPANY_ADMIN' ? 'Notifications' : 'Recent activity'}
            description={user.role === 'COMPANY_ADMIN' ? 'Unread company alerts' : 'Latest mock company events'}
          />
          <div className="p-5">
            {user.role === 'COMPANY_ADMIN' ? (
              companyNotifications.length > 0 ? (
                <div className="space-y-3">
                  {companyNotifications.slice(0, 6).map((item) => (
                    <div key={item.id} className="rounded-xl border border-slate-200 p-3">
                      <strong className="block text-sm text-slate-900">{item.title}</strong>
                      <span className="mt-1 block text-xs text-slate-500">{item.message}</span>
                      <span className="mt-2 block text-[10px] font-bold uppercase tracking-wider text-[#173c72]">
                        {item.category || 'Company'} · {item.read ? 'Read' : 'Unread'}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState title="No notifications" description="Company alerts and pending approvals will appear here." />
              )
            ) : user.role === 'EMPLOYEE' && employeeActivities.length > 0 ? (
              <div className="space-y-3">
                {employeeActivities.map((item) => (
                  <div key={item.id} className="flex items-start gap-3 rounded-lg bg-slate-50 p-3">
                    <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#b7f52a]" />
                    <div className="min-w-0 flex-1">
                      <strong className="block text-sm text-slate-900">{item.type}</strong>
                      <span className="block text-xs text-slate-500">
                        {item.reference} · {item.warehouseName}
                      </span>
                      <span className="mt-1 block text-xs text-slate-400">
                        {item.responsibleName} · {formatLocaleDate(item.date, { dateStyle: 'medium', timeStyle: 'short' })}
                      </span>
                    </div>
                    <div className="text-right">
                      <strong className="block text-xs text-slate-700">
                        {item.type === 'Stock out' ? '-' : '+'}
                        {formatLocaleNumber(item.quantity)} units
                      </strong>
                      <span className="mt-1 block text-[10px] font-bold uppercase text-emerald-700">
                        {item.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : user.role === 'EMPLOYEE' ? (
              <EmptyState
                title="No recent transactions"
                description="Authorized stock and warehouse activity will appear here."
              />
            ) : user.functions?.includes('Inventory') && dashboardData.inventory?.recent?.length ? (
              <div className="space-y-3">
                {liveInventory.movements.slice(0, 4).map((item) => (
                  <div key={item.id} className="flex items-start gap-3 rounded-lg bg-slate-50 p-3">
                    <span className="mt-1 h-2 w-2 rounded-full bg-[#b7f52a]" />
                    <div className="min-w-0 flex-1">
                      <strong className="block text-sm text-slate-900">{item.type}</strong>
                      <span className="text-xs text-slate-500">{item.warehouseName}</span>
                    </div>
                    <span className="text-xs font-bold text-slate-700">
                      {item.type === 'Stock out' ? '-' : '+'}
                      {formatLocaleNumber(item.quantity)} units
                    </span>
                  </div>
                ))}
              </div>
            ) : user.functions?.includes('Accounting') && dashboardData.accounting?.recentPayments?.length ? (
              <div className="space-y-3">
                {dashboardData.accounting.recentPayments.map((item) => (
                  <div key={item.id} className="rounded-lg bg-slate-50 p-3">
                    <strong className="block text-sm text-slate-900">{item.title}</strong>
                    <span className="text-xs text-slate-500">{item.detail}</span>
                    <strong className="mt-1 block text-sm text-[#173c72]">{item.amount}</strong>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                title="Nothing to show"
                description="There is no recent activity for the functions assigned to this account."
              />
            )}
          </div>
        </Card>
      </div>
    </>
  )
}
