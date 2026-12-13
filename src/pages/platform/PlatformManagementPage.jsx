import { useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Plus, Save } from 'lucide-react'
import { useCompany } from '../../context/CompanyContext'
import { platformAdminService } from '../../services/platform/platformAdminService'
import PageHeader from '../../components/ui/PageHeader'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import Modal from '../../components/ui/Modal'
import Notification from '../../components/ui/Notification'
import Table from '../../components/ui/Table'
import { Card, CardHeader } from '../../components/ui/Card'
import LocalizedText from '../../components/ui/LocalizedText'
import { formatLocaleCurrency, formatLocaleDate } from '../../i18n/formatters'

const sectionConfig = {
  subscriptions: { title: 'Subscriptions', eyebrow: 'Subscription management', description: 'Monitor plans, periods, renewal dates and company subscription status.' },
  plans: { title: 'Subscription Plans', eyebrow: 'Pricing and limits', description: 'Configure Starter, Professional and Enterprise plan limits.' },
  users: { title: 'Platform Users', eyebrow: 'Platform identities', description: 'Manage Super Admin and company administrator accounts.' },
  'business-types': { title: 'Business Types', eyebrow: 'Platform configuration', description: 'Configure industries and available operational modules.' },
  settings: { title: 'Platform Settings', eyebrow: 'Global configuration', description: 'Configure global platform identity and support settings.' },
  audit: { title: 'Audit Logs', eyebrow: 'Security and accountability', description: 'Review recorded platform administrative actions.' },
  health: { title: 'System Health', eyebrow: 'Platform monitoring', description: 'Development fixture status for platform components.' },
  support: { title: 'Customer Support', eyebrow: 'Support operations', description: 'Review tenant support tickets through an audited process.' },
  roles: { title: 'Platform Roles', eyebrow: 'Role and permission management', description: 'Review platform authorization boundaries.' },
}

export default function PlatformManagementPage() {
  const location = useLocation()
  const section = location.pathname.split('/').pop()
  const config = sectionConfig[section] || sectionConfig.settings
  const { companies, updateCompany } = useCompany()
  const [state, setState] = useState(() => platformAdminService.getState())
  const [notice, setNotice] = useState('')
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState({})

  const subscriptions = useMemo(
    () =>
      companies.map((company) => ({
        id: company.id,
        name: company.name,
        plan: company.subscriptionPlan || company.subscription,
        status: company.subscriptionStatus || (company.status === 'Suspended' ? 'Expired' : 'Active'),
        start: company.subscriptionStart || '—',
        expiry: company.subscriptionExpiry || '—',
        registrationNumber: company.registrationNumber || 'Not assigned',
      })),
    [companies],
  )

  const refresh = () => setState(platformAdminService.getState())

  function updatePlan(planId, values) {
    const updated = platformAdminService.updatePlan(planId, values)
    refresh()
    setNotice(`${updated.name} plan updated.`)
  }

  function setUserStatus(userId, status) {
    platformAdminService.setUserStatus(userId, status)
    refresh()
    setNotice(`Platform user changed to ${status}.`)
  }

  function setSubscription(companyId, status) {
    updateCompany(companyId, { subscriptionStatus: status })
    refresh()
    setNotice(`Subscription status changed to ${status}.`)
  }

  function submitSettings(event) {
    event.preventDefault()
    const next = platformAdminService.updateSettings(draft)
    setState(next)
    setNotice('Platform settings saved.')
  }

  function createBusinessType(event) {
    event.preventDefault()
    platformAdminService.createBusinessType({
      name: draft.name,
      modules: draft.modules ? draft.modules.split(',').map((item) => item.trim()) : [],
    })
    refresh()
    setDraft({})
    setOpen(false)
    setNotice('Business type created.')
  }

  function updateSupport(ticketId, status) {
    platformAdminService.updateSupportTicket(ticketId, { status })
    refresh()
    setNotice(`Support ticket moved to ${status}.`)
  }

  let columns = []
  let rows = []
  if (section === 'subscriptions') {
    columns = [
      { key: 'name', label: 'Company' },
      { key: 'plan', label: 'Plan' },
      { key: 'status', label: 'Status', render: (value) => (
        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${value === 'Active' ? 'bg-emerald-50 text-emerald-700' : value === 'Trial' ? 'bg-blue-50 text-blue-700' : 'bg-amber-50 text-amber-700'}`}>{value}</span>
      ) },
      { key: 'start', label: 'Start' },
      { key: 'expiry', label: 'Expiry' },
      { key: 'registrationNumber', label: 'Registration' },
    ]
    rows = subscriptions
  } else if (section === 'plans') {
    columns = [
      { key: 'name', label: 'Plan' },
      { key: 'price', label: 'Price', render: (value, row) => formatLocaleCurrency(value, row.currency) },
      { key: 'period', label: 'Period' },
      { key: 'maxUsers', label: 'Users' },
      { key: 'maxBranches', label: 'Branches' },
      { key: 'maxWarehouses', label: 'Warehouses' },
    ]
    rows = state.plans
  } else if (section === 'users') {
    columns = [
      { key: 'name', label: 'User' },
      { key: 'email', label: 'Email' },
      { key: 'role', label: 'Role' },
      { key: 'companyName', label: 'Company', render: (value) => value || 'Platform' },
      { key: 'status', label: 'Status' },
      { key: 'lastLogin', label: 'Last login', render: (value) => value ? formatLocaleDate(value, { dateStyle: 'medium', timeStyle: 'short' }) : '—' },
    ]
    rows = state.users
  } else if (section === 'business-types') {
    columns = [
      { key: 'name', label: 'Business type' },
      { key: 'status', label: 'Status' },
      { key: 'modules', label: 'Modules', render: (value) => value.join(', ') },
    ]
    rows = state.businessTypes
  } else if (section === 'audit') {
    columns = [
      { key: 'date', label: 'Date', render: (value) => formatLocaleDate(value, { dateStyle: 'medium', timeStyle: 'short' }) },
      { key: 'actor', label: 'Actor' },
      { key: 'action', label: 'Action' },
      { key: 'target', label: 'Target' },
      { key: 'result', label: 'Result' },
    ]
    rows = state.audit
  } else if (section === 'support') {
    columns = [
      { key: 'companyName', label: 'Company' },
      { key: 'subject', label: 'Subject' },
      { key: 'priority', label: 'Priority' },
      { key: 'status', label: 'Status' },
      { key: 'createdAt', label: 'Created', render: (value) => formatLocaleDate(value, { dateStyle: 'medium', timeStyle: 'short' }) },
    ]
    rows = state.support
  } else if (section === 'roles') {
    rows = [
      { id: 'role-super-admin', name: 'Super Admin', scope: 'Platform-wide', description: 'Platform companies, subscriptions, users and configuration.', actions: 'Full platform administration' },
      { id: 'role-company-admin', name: 'Company Administrator', scope: 'One company', description: 'Employees, roles, functions and company configuration.', actions: 'Tenant administration' },
      { id: 'role-employee', name: 'Employee', scope: 'Assigned company and locations', description: 'Assigned business functions and permissions only.', actions: 'Operation-specific actions' },
    ]
    columns = [
      { key: 'name', label: 'Role' },
      { key: 'scope', label: 'Scope' },
      { key: 'description', label: 'Description' },
      { key: 'actions', label: 'Authorization' },
    ]
  } else if (section === 'health') {
    rows = [
      { id: 'health-app', service: 'Frontend application', status: 'Operational', detail: 'React/Vite application' },
      { id: 'health-auth', service: 'Authentication adapter', status: 'Mock service', detail: 'Replace with real backend JWT service' },
      { id: 'health-data', service: 'Data adapter', status: 'Local fixtures', detail: 'Replace with authorized API adapter' },
      { id: 'health-api', service: 'Backend API', status: 'Not configured', detail: 'No backend implementation by requirement' },
    ]
    columns = [
      { key: 'service', label: 'Component' },
      { key: 'status', label: 'Status' },
      { key: 'detail', label: 'Detail' },
    ]
  }

  return (
    <>
      <PageHeader
        eyebrow="NEXORA platform"
        title={config.title}
        description={config.description}
        actions={
          section === 'business-types' ? (
            <Button onClick={() => setOpen(true)}>
              <Plus size={16} />
              Add business type
            </Button>
          ) : null
        }
      />
      {notice && (
        <div className="mb-5">
          <Notification type="success" message={notice} onDismiss={() => setNotice('')} />
        </div>
      )}

      {section === 'settings' ? (
        <Card>
          <CardHeader title="Global platform settings" description="Saved locally during frontend development" />
          <form className="grid gap-4 p-5 sm:grid-cols-2" onSubmit={submitSettings}>
            <Input
              id="platform-name"
              label="Platform name"
              value={draft.platformName ?? state.settings.platformName}
              onChange={(event) => setDraft((current) => ({ ...current, platformName: event.target.value }))}
            />
            <Input
              id="support-email"
              label="Support email"
              type="email"
              value={draft.supportEmail ?? state.settings.supportEmail}
              onChange={(event) => setDraft((current) => ({ ...current, supportEmail: event.target.value }))}
            />
            <Input
              id="default-currency"
              label="Default currency"
              value={draft.defaultCurrency ?? state.settings.defaultCurrency}
              onChange={(event) => setDraft((current) => ({ ...current, defaultCurrency: event.target.value.toUpperCase() }))}
            />
            <label className="flex items-center gap-3 rounded-lg border border-slate-200 px-4 py-3 text-sm">
              <input
                type="checkbox"
                checked={draft.maintenanceMode ?? state.settings.maintenanceMode}
                onChange={(event) => setDraft((current) => ({ ...current, maintenanceMode: event.target.checked }))}
              />
              Maintenance mode
            </label>
            <div className="sm:col-span-2 flex justify-end">
              <Button type="submit"><Save size={16} /> Save settings</Button>
            </div>
          </form>
        </Card>
      ) : section === 'plans' ? (
        <div className="grid gap-5 md:grid-cols-3">
          {state.plans.map((plan) => (
            <Card key={plan.id} className="p-5">
              <CardHeader title={plan.name} translateTitle={false} description={`${plan.period} subscription`} />
              <div className="p-5">
                <strong className="text-3xl text-slate-950">{formatLocaleCurrency(plan.price, plan.currency)}</strong>
                <dl className="mt-5 space-y-3 text-sm">
                  <div className="flex justify-between"><dt className="text-slate-500"><LocalizedText>Users</LocalizedText></dt><dd className="font-bold">{plan.maxUsers}</dd></div>
                  <div className="flex justify-between"><dt className="text-slate-500"><LocalizedText>Branches</LocalizedText></dt><dd className="font-bold">{plan.maxBranches}</dd></div>
                  <div className="flex justify-between"><dt className="text-slate-500"><LocalizedText>Warehouses</LocalizedText></dt><dd className="font-bold">{plan.maxWarehouses}</dd></div>
                </dl>
                <Button
                  className="mt-5 w-full"
                  variant="secondary"
                  onClick={() => {
                    setDraft(plan)
                    setOpen(true)
                  }}
                >
                  Edit limits
                </Button>
              </div>
            </Card>
          ))}
        </div>
      ) : section === 'users' ? (
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <Table
            columns={[
              ...columns,
              {
                key: 'actions',
                label: 'Actions',
                render: (_, user) => (
                  <Button
                    size="sm"
                    variant={user.status === 'Active' ? 'danger' : 'secondary'}
                    onClick={() => setUserStatus(user.id, user.status === 'Active' ? 'Suspended' : 'Active')}
                  >
                    {user.status === 'Active' ? 'Suspend' : 'Activate'}
                  </Button>
                ),
              },
            ]}
            rows={rows}
          />
        </section>
      ) : section === 'subscriptions' ? (
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <Table
            columns={[
              ...columns,
              {
                key: 'actions',
                label: 'Actions',
                render: (_, company) => (
                  <div className="flex gap-2">
                    {company.status !== 'Suspended' && (
                      <Button size="sm" variant="secondary" onClick={() => setSubscription(company.id, 'Expired')}>
                        Expire
                      </Button>
                    )}
                    <Button size="sm" onClick={() => setSubscription(company.id, 'Active')}>
                      Activate
                    </Button>
                  </div>
                ),
              },
            ]}
            rows={rows}
          />
        </section>
      ) : section === 'support' ? (
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <Table
            columns={[
              ...columns,
              {
                key: 'actions',
                label: 'Actions',
                render: (_, ticket) => (
                  <Button size="sm" variant="secondary" onClick={() => updateSupport(ticket.id, ticket.status === 'Resolved' ? 'In review' : 'Resolved')}>
                    {ticket.status === 'Resolved' ? 'Reopen' : 'Resolve'}
                  </Button>
                ),
              },
            ]}
            rows={rows}
          />
        </section>
      ) : (
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <Table columns={columns} rows={rows} />
        </section>
      )}

      <Modal
        open={open}
        title={section === 'plans' ? 'Edit subscription plan' : 'Create business type'}
        onClose={() => {
          setOpen(false)
          setDraft({})
        }}
      >
        {section === 'plans' ? (
          <form
            className="space-y-4"
            onSubmit={(event) => {
              event.preventDefault()
              updatePlan(draft.id, draft)
              setOpen(false)
            }}
          >
            <Input id="plan-price" label="Monthly price" type="number" value={draft.price || ''} onChange={(event) => setDraft((current) => ({ ...current, price: Number(event.target.value) }))} />
            <Input id="plan-users" label="Maximum users" type="number" value={draft.maxUsers || ''} onChange={(event) => setDraft((current) => ({ ...current, maxUsers: Number(event.target.value) }))} />
            <Input id="plan-branches" label="Maximum branches" type="number" value={draft.maxBranches || ''} onChange={(event) => setDraft((current) => ({ ...current, maxBranches: Number(event.target.value) }))} />
            <Input id="plan-warehouses" label="Maximum warehouses" type="number" value={draft.maxWarehouses || ''} onChange={(event) => setDraft((current) => ({ ...current, maxWarehouses: Number(event.target.value) }))} />
            <div className="flex justify-end"><Button type="submit">Save plan</Button></div>
          </form>
        ) : (
          <form className="space-y-4" onSubmit={createBusinessType}>
            <Input id="business-type-name" label="Business type" value={draft.name || ''} onChange={(event) => setDraft((current) => ({ ...current, name: event.target.value }))} required />
            <Input id="business-type-modules" label="Modules (comma separated)" value={draft.modules || ''} onChange={(event) => setDraft((current) => ({ ...current, modules: event.target.value }))} />
            <div className="flex justify-end"><Button type="submit">Create business type</Button></div>
          </form>
        )}
      </Modal>
    </>
  )
}
