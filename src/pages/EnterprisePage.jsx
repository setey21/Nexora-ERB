import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Bell, Building2, MapPin, Plus, Warehouse } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useCompany } from '../context/CompanyContext'
import { useCoreData } from '../hooks/useCoreData'
import PageHeader from '../components/ui/PageHeader'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import Modal from '../components/ui/Modal'
import Notification from '../components/ui/Notification'
import Table from '../components/ui/Table'
import { recordCompanyAudit } from '../services/company/companyAdminService'

const moduleConfig = {
  branches: {
    entity: 'branches',
    title: 'Branches',
    eyebrow: 'Branch management',
    icon: MapPin,
    fields: ['name', 'code', 'city', 'manager', 'employeeAssignments', 'warehouseAssignments', 'status'],
  },
  warehouses: {
    entity: 'warehouses',
    title: 'Warehouses',
    eyebrow: 'Warehouse management',
    icon: Warehouse,
    fields: ['name', 'code', 'location', 'manager', 'storekeepers', 'status'],
  },
  departments: {
    entity: 'departments',
    title: 'Departments',
    eyebrow: 'Human resources',
    icon: Building2,
    fields: ['name', 'code', 'manager', 'employeeAssignments', 'status'],
  },
  notifications: {
    entity: 'notifications',
    title: 'Notifications',
    eyebrow: 'Workspace alerts',
    icon: Bell,
    fields: ['title', 'message', 'read'],
  },
  audit: {
    entity: 'audit',
    title: 'Audit trail',
    eyebrow: 'Accountability',
    icon: Building2,
    fields: ['date', 'actor', 'action', 'recordType', 'recordId'],
  },
}

function labelize(value) {
  return value
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (letter) => letter.toUpperCase())
}

export default function EnterprisePage() {
  const location = useLocation()
  const moduleName = location.pathname.split('/')[2]
  const config = moduleConfig[moduleName] || moduleConfig.branches
  const { user } = useAuth()
  const { activeCompany } = useCompany()
  const { records, create, update } = useCoreData(config.entity)
  const [open, setOpen] = useState(false)
  const [notice, setNotice] = useState('')
  const [draft, setDraft] = useState({})
  const isReadOnly = moduleName === 'audit'
  const canManage =
    user.role === 'COMPANY_ADMIN' ||
    user.role === 'SUPER_ADMIN' ||
    (user.permissions?.['Branch Management'] || []).includes('Manage')

  const columns = config.fields.map((field) => ({
    key: field,
    label: labelize(field),
    render: (value) =>
      field === 'status' ? (
        <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
          {value || 'Active'}
        </span>
      ) : field === 'read' ? (
        value ? 'Read' : 'Unread'
      ) : (
        value ?? '—'
      ),
  }))

  if (moduleName === 'notifications') {
    columns.push({
      key: 'actions',
      label: 'Actions',
      render: (_, row) =>
        row.read ? null : (
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              update(row.id, { read: true })
              setNotice('Notification marked as read.')
            }}
          >
            Mark read
          </Button>
        ),
    })
  }

  function submit(event) {
    event.preventDefault()
    try {
      create({
        ...draft,
        name: draft.name || draft.title,
        status: draft.status || 'Active',
      })
      setDraft({})
      setOpen(false)
      setNotice(`${config.title} record created for ${activeCompany?.name}.`)
      recordCompanyAudit(
        activeCompany.id,
        user.name,
        `Created ${config.title.toLowerCase().replace(/s$/, '')}`,
        moduleName,
        draft.code || draft.name || draft.title || 'new-record',
        draft,
      )
    } catch (error) {
      setNotice(error.message)
    }
  }

  return (
    <>
      <PageHeader
        eyebrow={config.eyebrow}
        title={config.title}
        description={`${activeCompany?.name || 'Company'} workspace records`}
        actions={
          canManage && !isReadOnly ? (
            <Button onClick={() => setOpen(true)}>
              <Plus size={16} />
              Add {config.title.replace(/s$/, '').toLowerCase()}
            </Button>
          ) : null
        }
      />
      {notice && (
        <div className="mb-5">
          <Notification type="info" message={notice} onDismiss={() => setNotice('')} />
        </div>
      )}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <Table
          columns={columns}
          rows={records}
          emptyMessage={`No ${config.title.toLowerCase()} records exist for this company.`}
        />
      </section>
      <Modal open={open} title={`Add ${config.title.replace(/s$/, '').toLowerCase()}`} onClose={() => setOpen(false)}>
        <form className="space-y-4" onSubmit={submit}>
          <div className="grid gap-4 sm:grid-cols-2">
            {config.fields
              .filter((field) => field !== 'status' && field !== 'read')
              .map((field) => (
                <Input
                  key={field}
                  id={`enterprise-${field}`}
                  label={labelize(field)}
                  value={draft[field] || ''}
                  onChange={(event) =>
                    setDraft((current) => ({ ...current, [field]: event.target.value }))
                  }
                  required={field === 'name' || field === 'title'}
                />
              ))}
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit">Save record</Button>
          </div>
        </form>
      </Modal>
    </>
  )
}
