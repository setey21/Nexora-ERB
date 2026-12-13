import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import PageHeader from '../components/ui/PageHeader'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import Modal from '../components/ui/Modal'
import Table from '../components/ui/Table'
import Notification from '../components/ui/Notification'
import { useCoreData } from '../hooks/useCoreData'
import { useCompany } from '../context/CompanyContext'

const pageConfig = {
  products: {
    entity: 'products',
    title: 'Products',
    eyebrow: 'Product management',
    fields: ['name', 'code', 'sku', 'category', 'unit', 'purchasePrice', 'sellingPrice'],
  },
  sales: {
    entity: 'sales',
    title: 'Sales',
    eyebrow: 'Sales workspace',
    fields: ['invoiceNumber', 'customer', 'date', 'total', 'status'],
  },
  procurement: {
    entity: 'procurement',
    title: 'Procurement',
    eyebrow: 'Purchase management',
    fields: ['reference', 'supplier', 'date', 'total', 'status'],
  },
  customers: {
    entity: 'customers',
    title: 'Customers',
    eyebrow: 'Customer management',
    fields: ['name', 'code', 'phone', 'balance', 'status'],
  },
  suppliers: {
    entity: 'suppliers',
    title: 'Suppliers',
    eyebrow: 'Supplier management',
    fields: ['name', 'code', 'phone', 'balance', 'status'],
  },
  inventory: {
    entity: 'inventory',
    title: 'Stock balance',
    eyebrow: 'Inventory workspace',
    fields: ['productName', 'warehouse', 'quantity', 'minimum', 'status'],
  },
  accounting: {
    entity: 'accounting',
    title: 'Financial transactions',
    eyebrow: 'Accounting workspace',
    fields: ['date', 'reference', 'description', 'debit', 'credit', 'status'],
  },
  cash: {
    entity: 'accounting',
    title: 'Cash management',
    eyebrow: 'Payments and cash',
    fields: ['date', 'reference', 'description', 'debit', 'credit', 'status'],
  },
  branches: {
    entity: 'branches',
    title: 'Branches',
    eyebrow: 'Enterprise locations',
    fields: ['name', 'code', 'city', 'status'],
  },
  warehouses: {
    entity: 'warehouses',
    title: 'Warehouses',
    eyebrow: 'Warehouse management',
    fields: ['name', 'code', 'location', 'status'],
  },
  reports: {
    entity: 'accounting',
    title: 'Reports and analytics',
    eyebrow: 'Authorized reporting',
    fields: ['date', 'reference', 'description', 'status'],
  },
}

const functionByModule = {
  products: 'Product Management',
  sales: 'Sales',
  procurement: 'Procurement',
  customers: 'Customer Management',
  suppliers: 'Supplier Management',
  inventory: 'Inventory',
  accounting: 'Accounting',
  cash: 'Cash Management',
  branches: 'Branch Management',
  warehouses: 'Warehouse Management',
  reports: 'Reports and Analytics',
}

function nextWorkflowStatus(moduleName, status) {
  if (moduleName === 'sales') {
    return {
      Draft: 'Confirmed',
      Confirmed: 'Completed',
      Completed: 'Returned',
    }[status]
  }
  if (moduleName === 'procurement') {
    return {
      Draft: 'Submitted',
      Submitted: 'Approved',
      Approved: 'Partially Received',
      'Partially Received': 'Completed',
    }[status]
  }
  return null
}

function labelize(value) {
  return value
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (letter) => letter.toUpperCase())
}

export default function CoreModulePage() {
  const location = useLocation()
  const { activeCompany } = useCompany()
  const moduleName = location.pathname.split('/')[2]
  const config = pageConfig[moduleName] || pageConfig.products
  const { user } = useAuth()
  const { records, create, update, remove } = useCoreData(config.entity)
  const [open, setOpen] = useState(false)
  const [notice, setNotice] = useState('')
  const [draft, setDraft] = useState({})
  const [advancedOpen, setAdvancedOpen] = useState(false)

  const businessAttributes =
    moduleName === 'products'
      ? activeCompany?.businessType === 'Electronics'
        ? ['model', 'manufacturer', 'serialNumber', 'warranty', 'specifications']
        : activeCompany?.businessType === 'Clothing and Fashion'
          ? ['size', 'color', 'material', 'collection', 'variants']
          : activeCompany?.businessType === 'Supermarket and Grocery'
            ? ['batchNumber', 'expiryDate', 'barcode', 'packaging', 'unitConversion']
            : []
      : []
  const [editingId, setEditingId] = useState(null)
  const functionName = functionByModule[moduleName]
  const permissions =
    user.role === 'COMPANY_ADMIN' || user.role === 'SUPER_ADMIN'
      ? ['View', 'Create', 'Edit', 'Delete', 'Approve', 'Reject', 'Export', 'Print', 'Manage']
      : user.permissions?.[functionName] || []
  const canCreate = permissions.includes('Create')
  const canEdit = permissions.includes('Edit')
  const canDelete = permissions.includes('Delete')
  const canApprove = permissions.includes('Approve')

  const columns = config.fields.map((field) => ({
    key: field,
    label: labelize(field),
    render: (value) =>
      field === 'status' ? (
        <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
          {value || 'Draft'}
        </span>
      ) : (
        value ?? '—'
      ),
  }))
  if (moduleName === 'sales' || moduleName === 'procurement') {
    columns.push({
      key: 'actions',
      label: 'Actions',
      render: (_, row) => {
        const nextStatus = nextWorkflowStatus(moduleName, row.status)
        return (
          <div className="flex gap-2">
            {nextStatus && (canApprove || canEdit) && (
              <Button
                size="sm"
                variant="secondary"
                onClick={() => {
                  update(row.id, { status: nextStatus })
                  setNotice(`Status changed to ${nextStatus}.`)
                }}
              >
                {nextStatus}
              </Button>
            )}
            {canEdit && (
              <Button
                size="sm"
                variant="secondary"
                onClick={() => {
                  setDraft(row)
                  setEditingId(row.id)
                  setOpen(true)
                }}
              >
                Edit
              </Button>
            )}
            {canDelete && row.status !== 'Posted' && row.status !== 'Completed' && (
              <Button
                size="sm"
                variant="danger"
                onClick={() => {
                  if (!window.confirm('Delete this record?')) return
                  try {
                    remove(row.id)
                    setNotice('Record deleted.')
                  } catch (error) {
                    setNotice(error.message)
                  }
                }}
              >
                Delete
              </Button>
            )}
          </div>
        )
      },
    })
  }

  function submit(event) {
    event.preventDefault()
    try {
      if (editingId) {
        update(editingId, draft)
        setNotice(`${config.title.replace(/s$/, '')} record was updated.`)
      } else {
        const initialStatus =
          moduleName === 'sales'
            ? 'Draft'
            : moduleName === 'procurement'
              ? 'Draft'
              : draft.status || 'Active'
        create({ ...draft, status: initialStatus })
        setNotice(`${config.title.replace(/s$/, '')} record was created.`)
      }
      setDraft({})
      setEditingId(null)
      setOpen(false)
    } catch (error) {
      setNotice(error.message)
    }
  }

  return (
    <>
      <PageHeader
        eyebrow={config.eyebrow}
        title={config.title}
        description="Company-isolated frontend records for this workspace."
        actions={canCreate ? (
          <Button
            onClick={() => {
              setEditingId(null)
              setDraft({})
              setOpen(true)
            }}
          >
            <Plus size={16} />
            Add {config.title.replace(/s$/, '').toLowerCase()}
          </Button>
        ) : null}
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

      <Modal
        open={open}
        title={`${editingId ? 'Edit' : 'Add'} ${config.title.replace(/s$/, '').toLowerCase()}`}
        description="Frontend-only record"
        onClose={() => {
          setOpen(false)
          setEditingId(null)
          setDraft({})
        }}
      >
        <form className="space-y-4" onSubmit={submit}>
          <div className="grid gap-4 sm:grid-cols-2">
            {config.fields
              .filter((field) => field !== 'status')
              .map((field) => (
                <Input
                  key={field}
                  id={`field-${field}`}
                  label={labelize(field)}
                  value={draft[field] || ''}
                  onChange={(event) =>
                    setDraft((current) => ({
                      ...current,
                      [field]:
                        ['purchasePrice', 'sellingPrice', 'balance', 'quantity', 'minimum', 'total', 'debit', 'credit'].includes(field)
                          ? Number(event.target.value)
                          : event.target.value,
                    }))
                  }
                  required={['name', 'productName', 'code', 'invoiceNumber', 'reference'].includes(field)}
                />
              ))}
          </div>
          {businessAttributes.length > 0 && (
            <div className="rounded-lg border border-slate-200">
              <button
                type="button"
                className="flex w-full items-center justify-between px-4 py-3 text-sm font-semibold text-slate-700"
                onClick={() => setAdvancedOpen((open) => !open)}
                aria-expanded={advancedOpen}
              >
                Advanced details
                <span>{advancedOpen ? 'Hide' : 'Show'}</span>
              </button>
              {advancedOpen && (
                <div className="grid gap-4 border-t border-slate-200 p-4 sm:grid-cols-2">
                  {businessAttributes.map((field) => (
                    <Input
                      key={field}
                      id={`advanced-${field}`}
                      label={labelize(field)}
                      value={draft[field] || ''}
                      onChange={(event) =>
                        setDraft((current) => ({ ...current, [field]: event.target.value }))
                      }
                    />
                  ))}
                </div>
              )}
            </div>
          )}
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit">Save record</Button>
          </div>
        </form>
      </Modal>
    </>
  )
}
