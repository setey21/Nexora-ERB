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
import { inventoryService } from '../services/inventory/inventoryService'
import { translateUi } from '../i18n/uiText'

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
  return translateUi(value
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (letter) => letter.toUpperCase()))
}

export default function EnterprisePage() {
  const location = useLocation()
  const moduleName = location.pathname.split('/')[2]
  const config = moduleConfig[moduleName] || moduleConfig.branches
  const { user } = useAuth()
  const { activeCompany, updateCompany } = useCompany()
  const { records: storedRecords, create, update, remove } = useCoreData(config.entity)
  const [open, setOpen] = useState(false)
  const [notice, setNotice] = useState('')
  const [draft, setDraft] = useState({})
  const [editingId, setEditingId] = useState(null)
  const isReadOnly = moduleName === 'audit'
  const isCompanyLocation = moduleName === 'branches' || moduleName === 'warehouses'
  const isManageable = isCompanyLocation || moduleName === 'departments'
  const companyRecords = isCompanyLocation ? activeCompany?.[config.entity] || [] : []
  const records = isCompanyLocation
    ? [...new Map([...companyRecords, ...storedRecords].map((record) => [record.id, record])).values()]
    : storedRecords
  const canManage =
    user.role === 'COMPANY_ADMIN' ||
    user.role === 'SUPER_ADMIN' ||
    (isCompanyLocation
      ? (user.permissions?.['Branch Management'] || []).includes('Manage')
      : (user.permissions?.['Human Resources'] || []).includes('Manage'))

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

  if (isManageable) {
    columns.push({
      key: 'actions',
      label: 'Actions',
      render: (_, row) => (
        <div className="flex flex-wrap gap-2">
          {canManage && (
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                setEditingId(row.id)
                setDraft(row)
                setOpen(true)
              }}
            >
              Edit
            </Button>
          )}
          {canManage && (
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                const status = row.status === 'Inactive' ? 'Active' : 'Inactive'
                update(row.id, { status })
                if (isCompanyLocation) {
                  updateCompany(activeCompany.id, {
                    [config.entity]: companyRecords.map((item) =>
                      item.id === row.id ? { ...item, status } : item,
                    ),
                  })
                }
                setNotice(row.status === 'Inactive' ? 'Location activated.' : 'Location archived.')
              }}
            >
              {row.status === 'Inactive' ? 'Activate' : 'Archive'}
            </Button>
          )}
          {canManage && (
            <Button
              size="sm"
              variant="danger"
              onClick={async () => {
                if (!window.confirm(`Delete ${row.name}?`)) return
                try {
                  if (moduleName === 'warehouses') {
                    inventoryService.deleteWarehouse(activeCompany.id, row.id)
                  }
                  if (storedRecords.some((item) => item.id === row.id)) remove(row.id)
                  if (isCompanyLocation) {
                    await updateCompany(activeCompany.id, {
                      [config.entity]: companyRecords.filter((item) => item.id !== row.id),
                    })
                  }
                  setNotice(`${config.title.replace(/s$/, '')} deleted.`)
                } catch (error) {
                  setNotice(error.message)
                }
              }}
            >
              Delete
            </Button>
          )}
        </div>
      ),
    })
  }

  async function updateCompanyLocation(record, isNew = false) {
    if (!isCompanyLocation) return
    const current = companyRecords
    const next = isNew
      ? [...current.filter((item) => item.id !== record.id), record]
      : current.some((item) => item.id === record.id)
        ? current.map((item) => (item.id === record.id ? { ...item, ...record } : item))
        : [...current, record]
    await updateCompany(activeCompany.id, { [config.entity]: next })
  }

  async function submit(event) {
    event.preventDefault()
    try {
      const values = {
        ...draft,
        name: draft.name || draft.title,
        status: draft.status || 'Active',
      }
      const record = editingId
        ? storedRecords.some((item) => item.id === editingId)
          ? update(editingId, values)
          : { ...values, id: editingId, businessId: activeCompany.id }
        : create(values)
      await updateCompanyLocation(record, !editingId)
      setDraft({})
      setEditingId(null)
      setOpen(false)
      setNotice(`${config.title} record ${editingId ? 'updated' : 'created'} for ${activeCompany?.name}.`)
      recordCompanyAudit(
        activeCompany.id,
        user.name,
        `${editingId ? 'Updated' : 'Created'} ${config.title.toLowerCase().replace(/s$/, '')}`,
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
      <Modal open={open} title={`${editingId ? 'Edit' : 'Add'} ${config.title.replace(/s$/, '').toLowerCase()}`} onClose={() => { setOpen(false); setEditingId(null); setDraft({}) }}>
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
          <div className="flex flex-wrap justify-end gap-2">
            <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
          <Button type="submit">{editingId ? 'Save changes' : 'Save record'}</Button>
          </div>
        </form>
      </Modal>
    </>
  )
}
