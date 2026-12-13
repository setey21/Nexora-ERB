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
import { productService } from '../services/products/productService'
import { inventoryService } from '../services/inventory/inventoryService'
import { translateUi } from '../i18n/uiText'
import { formatLocaleNumber } from '../i18n/formatters'

const pageConfig = {
  items: {
    entity: 'items',
    title: 'Items',
    eyebrow: 'Trade element catalog',
    fields: ['name', 'code', 'category', 'unit', 'description', 'status'],
  },
  services: {
    entity: 'services',
    title: 'Services',
    eyebrow: 'Service catalog',
    fields: ['name', 'code', 'category', 'unit', 'sellingPrice', 'description', 'status'],
  },
  products: {
    entity: 'products',
    title: 'Products',
    eyebrow: 'Product management',
    fields: ['name', 'code', 'sku', 'category', 'unit', 'purchasePrice', 'sellingPrice', 'minimumStock', 'status'],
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
  items: 'Product Management',
  services: 'Product Management',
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
  return translateUi(value
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (letter) => letter.toUpperCase()))
}

export default function CoreModulePage() {
  const location = useLocation()
  const { activeCompany } = useCompany()
  const moduleName = location.pathname.split('/')[2]
  const config = pageConfig[moduleName] || pageConfig.products
  const { user } = useAuth()
  const { records, create, update, remove, refresh } = useCoreData(config.entity)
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
  const productInventory =
    moduleName === 'products'
      ? inventoryService.getSummary(activeCompany?.id, activeCompany?.warehouses || [])
      : null

  const columns = config.fields.map((field) => ({
    key: field,
    label: labelize(field),
    render: (value) =>
      field === 'status' ? (
        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
          value === 'Inactive' ? 'bg-slate-100 text-slate-600' : 'bg-emerald-50 text-emerald-700'
        }`}>
          {value || 'Draft'}
        </span>
      ) : (
        value ?? '—'
      ),
  }))
  if (moduleName === 'products') {
    columns.splice(config.fields.length - 1, 0, {
      key: 'stockOnHand',
      label: 'Stock on hand',
      render: (_, product) =>
        formatLocaleNumber(productInventory.balances.filter((balance) => balance.productId === product.id)
          .reduce((total, balance) => total + Number(balance.quantity || 0), 0)),
    })
  }
  if (moduleName === 'products') {
    columns.push({
      key: 'actions',
      label: 'Actions',
      render: (_, product) => (
        <div className="flex flex-wrap gap-2">
          {canEdit && (
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                const minimumStock =
                  product.minimumStock ??
                  productInventory
                    .balances.find((balance) => balance.productId === product.id)?.minimum ??
                  0
                setDraft({ ...product, minimumStock })
                setEditingId(product.id)
                setOpen(true)
              }}
            >
              Edit
            </Button>
          )}
          {canEdit && (
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                try {
                  productService.setStatus(
                    activeCompany.id,
                    product.id,
                    product.status === 'Inactive' ? 'Active' : 'Inactive',
                  )
                  refresh()
                  setNotice(product.status === 'Inactive' ? 'Product activated.' : 'Product archived.')
                } catch (error) {
                  setNotice(error.message)
                }
              }}
            >
              {product.status === 'Inactive' ? 'Activate' : 'Archive'}
            </Button>
          )}
          {canDelete && (
            <Button
              size="sm"
              variant="danger"
              onClick={() => {
                if (!window.confirm('Delete this product? This is available only when it has no stock or history.')) return
                try {
                  productService.delete(activeCompany.id, product.id)
                  refresh()
                  setNotice('Product deleted.')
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
  } else if (moduleName !== 'products') {
    columns.push({
      key: 'actions',
      label: 'Actions',
      render: (_, row) => (
        <div className="flex flex-wrap gap-2">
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
          {canEdit && ['Active', 'Inactive'].includes(row.status) && (
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                try {
                  update(row.id, { status: row.status === 'Inactive' ? 'Active' : 'Inactive' })
                  setNotice(row.status === 'Inactive' ? 'Record activated.' : 'Record archived.')
                } catch (error) {
                  setNotice(error.message)
                }
              }}
            >
              {row.status === 'Inactive' ? 'Activate' : 'Archive'}
            </Button>
          )}
          {canDelete && !['Posted', 'Completed'].includes(row.status) && (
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
      ),
    })
  }

  function submit(event) {
    event.preventDefault()
    try {
      if (editingId) {
        if (moduleName === 'products') {
          productService.update(activeCompany.id, editingId, draft)
          refresh()
        } else {
          update(editingId, draft)
        }
        setNotice(`${config.title.replace(/s$/, '')} record was updated.`)
      } else {
        const initialStatus =
          moduleName === 'sales'
            ? 'Draft'
            : moduleName === 'procurement'
              ? 'Draft'
              : draft.status || 'Active'
        if (moduleName === 'products') {
          productService.create(activeCompany.id, draft, activeCompany.warehouses || [])
          refresh()
        } else {
          create({ ...draft, status: initialStatus })
        }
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
        description={moduleName === 'products' ? 'Product details, prices, and stock settings.' : 'Company record'}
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
                  value={draft[field] ?? ''}
                  type={['purchasePrice', 'sellingPrice', 'minimumStock', 'balance', 'quantity', 'minimum', 'total', 'debit', 'credit'].includes(field) ? 'number' : 'text'}
                  min={['purchasePrice', 'sellingPrice', 'minimumStock'].includes(field) ? '0' : undefined}
                  step={['purchasePrice', 'sellingPrice'].includes(field) ? '0.01' : '1'}
                  onChange={(event) =>
                    setDraft((current) => ({
                      ...current,
                      [field]:
                        ['purchasePrice', 'sellingPrice', 'minimumStock', 'balance', 'quantity', 'minimum', 'total', 'debit', 'credit'].includes(field)
                          ? Number(event.target.value)
                          : event.target.value,
                    }))
                  }
                  required={moduleName === 'products'
                    ? ['name', 'code', 'sku', 'category', 'unit', 'purchasePrice', 'sellingPrice'].includes(field)
                    : ['name', 'productName', 'code', 'invoiceNumber', 'reference'].includes(field)}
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
          <div className="flex flex-wrap justify-end gap-2">
            <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit">Save {moduleName === 'products' ? 'product' : 'record'}</Button>
          </div>
        </form>
      </Modal>
    </>
  )
}
