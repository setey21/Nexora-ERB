import { Building2, Plus } from 'lucide-react'
import { useState } from 'react'
import { useCompany } from '../context/CompanyContext'
import Button from '../components/ui/Button'
import Modal from '../components/ui/Modal'
import PageHeader from '../components/ui/PageHeader'
import Table from '../components/ui/Table'
import Input from '../components/ui/Input'
import Notification from '../components/ui/Notification'

export default function CompaniesPage() {
  const { companies, activeCompany, selectCompany, createCompany } = useCompany()
  const [open, setOpen] = useState(false)
  const [notice, setNotice] = useState('')
  const [companyName, setCompanyName] = useState('')
  const [businessType, setBusinessType] = useState('Electronics')

  async function saveCompany(event) {
    event.preventDefault()
    try {
      await createCompany({
        name: companyName.trim(),
        shortName: companyName.trim().slice(0, 2).toUpperCase(),
        businessType,
        subscription: 'Starter',
        currency: 'ETB',
        branches: [],
        warehouses: [],
        enabledModules: ['dashboard', 'settings'],
      })
      setCompanyName('')
      setNotice('The company workspace was created.')
      setOpen(false)
    } catch (error) {
      setNotice(error.message)
    }
  }

  const columns = [
    {
      key: 'name',
      label: 'Company',
      render: (value, row) => (
        <button
          className="text-left"
          onClick={() => selectCompany(row.id)}
          type="button"
        >
          <strong className="block text-slate-900">{value}</strong>
          <span className="text-xs text-slate-500">{row.businessType}</span>
        </button>
      ),
    },
    { key: 'subscription', label: 'Subscription' },
    { key: 'currency', label: 'Currency' },
    {
      key: 'status',
      label: 'Status',
      render: (value) => (
        <span
          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
            value === 'Active'
              ? 'bg-emerald-50 text-emerald-700'
              : 'bg-amber-50 text-amber-700'
          }`}
        >
          {value}
        </span>
      ),
    },
  ]

  return (
    <>
      <PageHeader
        eyebrow="Super Admin"
        title="Companies"
        description="Manage platform companies and open an isolated company workspace."
        actions={
          <Button onClick={() => setOpen(true)}>
            <Plus size={16} />
            Create company
          </Button>
        }
      />
      {notice && (
        <div className="mb-5">
          <Notification type="info" message={notice} onDismiss={() => setNotice('')} />
        </div>
      )}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-blue-50 text-[#12366f]">
            <Building2 size={18} />
          </span>
          <div>
            <strong className="block text-sm text-slate-900">Company workspaces</strong>
            <span className="text-xs text-slate-500">
              Active: {activeCompany?.name}
            </span>
          </div>
        </div>
        <Table columns={columns} rows={companies} />
      </section>

      <Modal
        open={open}
        title="Create company"
        description="Initial company configuration"
        onClose={() => setOpen(false)}
      >
        <form className="space-y-4" onSubmit={saveCompany}>
          <Input
            id="company-name"
            label="Company name"
            value={companyName}
            onChange={(event) => setCompanyName(event.target.value)}
            required
          />
          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-slate-700">Business type</span>
            <select
              className="h-11 w-full rounded-lg border border-slate-300 px-3 text-sm"
              value={businessType}
              onChange={(event) => setBusinessType(event.target.value)}
            >
              <option>Electronics</option>
              <option>Clothing and Fashion</option>
              <option>Supermarket and Grocery</option>
              <option>Service Business</option>
              <option>Custom Business</option>
            </select>
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit">Create company</Button>
          </div>
        </form>
      </Modal>
    </>
  )
}
