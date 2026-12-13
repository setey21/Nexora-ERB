import { useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { CreditCard, Plus, RotateCcw, ShoppingCart } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useCompany } from '../context/CompanyContext'
import { useCoreData } from '../hooks/useCoreData'
import { coreDataService } from '../services/core/coreDataService'
import { inventoryService } from '../services/inventory/inventoryService'
import PageHeader from '../components/ui/PageHeader'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import Modal from '../components/ui/Modal'
import Notification from '../components/ui/Notification'
import Table from '../components/ui/Table'
import LocalizedText from '../components/ui/LocalizedText'
import LocalizedOption from '../components/ui/LocalizedOption'
import { formatLocaleCurrency } from '../i18n/formatters'

const operationConfig = {
  'cash-sales': {
    title: 'Cash Sales',
    type: 'Cash',
    description: 'Record and complete paid over-the-counter sales.',
  },
  'credit-sales': {
    title: 'Credit Sales',
    type: 'Credit',
    description: 'Create customer credit invoices and track receivables.',
  },
  'sales-adjustment': {
    title: 'Sales Adjustment',
    type: 'Adjustment',
    description: 'Correct an eligible sales draft or confirmed transaction.',
  },
  'sales-return': {
    title: 'Sales Return',
    type: 'Return',
    description: 'Return completed goods to inventory and reverse the linked journal.',
  },
}

export default function BusinessOperationsPage() {
  const location = useLocation()
  const operationKey = location.pathname.split('/').pop()
  const config = operationConfig[operationKey]
  const { user } = useAuth()
  const { activeCompany } = useCompany()
  const { records: sales, create, update } = useCoreData('sales')
  const inventory = useMemo(
    () => inventoryService.getSummary(activeCompany?.id, activeCompany?.warehouses || []),
    [activeCompany?.id, activeCompany?.warehouses],
  )
  const availableBalances = inventory.balances.filter(
    (balance) => balance.status !== 'Inactive' && Number(balance.quantity) > 0,
  )
  const [open, setOpen] = useState(false)
  const [notice, setNotice] = useState('')
  const [editingSale, setEditingSale] = useState(null)
  const [draft, setDraft] = useState(() => ({
    invoiceNumber: '',
    customer: '',
    date: new Date().toISOString().slice(0, 10),
    productId: availableBalances[0]?.productId || '',
    warehouseId: availableBalances[0]?.warehouseId || '',
    quantity: 1,
    total: 0,
  }))

  if (!config) return null

  const permissions =
    user.role === 'COMPANY_ADMIN' || user.role === 'SUPER_ADMIN'
      ? ['View', 'Create', 'Edit', 'Approve', 'Reject', 'Print']
      : user.permissions?.Sales || []
  const canCreate = permissions.includes('Create')
  const canApprove = permissions.includes('Approve')

  const filteredSales = sales.filter((sale) =>
    config.type === 'Return'
      ? sale.status === 'Completed' || sale.status === 'Returned'
      : config.type === 'Adjustment'
        ? ['Draft', 'Confirmed', 'Completed'].includes(sale.status || 'Draft')
      : (sale.salesType || 'Cash') === config.type,
  )

  const columns = [
    { key: 'invoiceNumber', label: 'Invoice' },
    { key: 'customer', label: 'Customer' },
    { key: 'date', label: 'Date' },
    { key: 'productName', label: 'Product', render: (value) => value || '—' },
    { key: 'quantity', label: 'Quantity', render: (value) => value || '—' },
    {
      key: 'total',
      label: 'Total',
      render: (value) => formatLocaleCurrency(value || 0),
    },
    {
      key: 'status',
      label: 'Status',
      render: (value) => (
        <span
          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
            value === 'Returned'
              ? 'bg-amber-50 text-amber-700'
              : value === 'Completed'
                ? 'bg-emerald-50 text-emerald-700'
                : 'bg-blue-50 text-blue-700'
          }`}
        >
          {value || 'Draft'}
        </span>
      ),
    },
  ]

  if (config.type === 'Return') {
    columns.push({
      key: 'actions',
      label: 'Actions',
      render: (_, sale) =>
        sale.status === 'Completed' && canApprove ? (
          <Button size="sm" variant="secondary" onClick={() => returnSale(sale)}>
            <RotateCcw size={14} />
            Return sale
          </Button>
        ) : null,
    })
  } else if (config.type === 'Adjustment') {
    columns.push({
      key: 'actions',
      label: 'Actions',
      render: (_, sale) =>
        sale.status !== 'Returned' && canCreate ? (
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              setEditingSale(sale)
              setDraft({
                invoiceNumber: sale.invoiceNumber,
                customer: sale.customer,
                date: sale.date,
                productId: sale.productId,
                warehouseId: sale.warehouseId,
                quantity: sale.quantity || 1,
                total: sale.total || 0,
              })
              setOpen(true)
            }}
          >
            Adjust
          </Button>
        ) : null,
    })
  } else {
    columns.push({
      key: 'actions',
      label: 'Actions',
      render: (_, sale) => {
        if (sale.status === 'Draft' && canApprove) {
          return (
            <Button size="sm" variant="secondary" onClick={() => confirmSale(sale)}>
              Confirm
            </Button>
          )
        }
        if (sale.status === 'Confirmed' && canApprove) {
          return (
            <Button size="sm" onClick={() => completeSale(sale)}>
              Complete
            </Button>
          )
        }
        return null
      },
    })
  }

  function selectedProduct() {
    return inventory.balances.find(
      (item) =>
        item.productId === draft.productId &&
        item.warehouseId === draft.warehouseId &&
        item.status !== 'Inactive',
    )
  }

  function updateDraftQuantity(quantity) {
    const product = selectedProduct()
    const nextQuantity = Math.max(0, Number(quantity))
    setDraft((current) => ({
      ...current,
      quantity: nextQuantity,
      total: product ? product.sellingPrice * nextQuantity : 0,
    }))
  }

  function submit(event) {
    event.preventDefault()
    try {
      if (editingSale) {
        const product = selectedProduct()
        if (!product) throw new Error('Select an available product.')
        if (draft.quantity <= 0) throw new Error('Enter a quantity greater than zero.')
        const previousQuantity = Number(editingSale.quantity || 0)
        const nextQuantity = Number(draft.quantity)
        const quantityDifference = nextQuantity - previousQuantity

        if (editingSale.status !== 'Completed' && nextQuantity > product.quantity) {
          throw new Error('The sale quantity exceeds available stock.')
        }

        if (editingSale.status === 'Completed' && quantityDifference !== 0) {
          inventoryService.recordMovement(activeCompany.id, {
            type: quantityDifference > 0 ? 'Stock out' : 'Stock in',
            productId: editingSale.productId,
            warehouseId: editingSale.warehouseId,
            quantity: Math.abs(quantityDifference),
            reference: `ADJUST-${editingSale.invoiceNumber}`,
          })
        }

        update(editingSale.id, {
          customer: draft.customer,
          date: draft.date,
          productId: draft.productId,
          productName: product.productName,
          warehouseId: product.warehouseId,
          quantity: nextQuantity,
          total: Number(draft.total),
          status: editingSale.status,
        })
        setEditingSale(null)
        setNotice(`Sales adjustment posted for ${editingSale.invoiceNumber}.`)
        setOpen(false)
        return
      }

      const product = selectedProduct()
      if (!product) throw new Error('Select an available product.')
      if (!draft.customer.trim()) throw new Error('Enter a customer name.')
      if (draft.quantity <= 0) throw new Error('Enter a quantity greater than zero.')
      if (draft.quantity > product.quantity) {
        throw new Error('The sale quantity exceeds available stock.')
      }
      create({
        ...draft,
        salesType: config.type,
        invoiceNumber: draft.invoiceNumber.trim() || `INV-${Date.now().toString().slice(-6)}`,
        productName: product.productName,
        warehouseId: product.warehouseId,
        status: 'Draft',
      })
      setNotice(`${config.title} draft created.`)
      setOpen(false)
    } catch (error) {
      setNotice(error.message)
    }
  }

  function confirmSale(sale) {
    update(sale.id, { status: 'Confirmed' })
    setNotice(`Sale ${sale.invoiceNumber} confirmed.`)
  }

  function completeSale(sale) {
    try {
      inventoryService.recordMovement(activeCompany.id, {
        type: 'Stock out',
        productId: sale.productId,
        warehouseId: sale.warehouseId,
        quantity: sale.quantity,
        reference: sale.invoiceNumber,
      })
      coreDataService.recordLinkedJournal(activeCompany.id, {
        reference: sale.invoiceNumber,
        description: `${sale.salesType || 'Sales'} transaction for ${sale.customer}`,
        amount: sale.total,
        sourceType: 'sale',
        sourceId: sale.id,
      })
      update(sale.id, { status: 'Completed' })
      setNotice(`Sale ${sale.invoiceNumber} completed.`)
    } catch (error) {
      setNotice(error.message)
    }
  }

  function returnSale(sale) {
    try {
      inventoryService.recordMovement(activeCompany.id, {
        type: 'Stock in',
        productId: sale.productId,
        warehouseId: sale.warehouseId,
        quantity: sale.quantity,
        reference: `RETURN-${sale.invoiceNumber}`,
      })
      coreDataService.reverseLinkedJournal(activeCompany.id, {
        reference: sale.invoiceNumber,
        description: `Reversal of sale ${sale.invoiceNumber}`,
        amount: sale.total,
        sourceType: 'sale',
        sourceId: sale.id,
      })
      update(sale.id, { status: 'Returned' })
      setNotice(`Sale ${sale.invoiceNumber} returned to stock.`)
    } catch (error) {
      setNotice(error.message)
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Business operations"
        title={config.title}
        description={config.description}
        actions={
          canCreate && config.type !== 'Return' && config.type !== 'Adjustment' ? (
            <Button onClick={() => setOpen(true)}>
              <Plus size={16} />
              New {config.title.toLowerCase()}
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
          rows={filteredSales}
          emptyMessage={`No ${config.title.toLowerCase()} records exist for this company.`}
        />
      </section>

      <Modal
        open={open}
        title={editingSale ? `Adjust ${editingSale.invoiceNumber}` : `New ${config.title.toLowerCase()}`}
        description="The stock balance changes only after completion or completed-sale quantity adjustment."
        onClose={() => {
          setOpen(false)
          setEditingSale(null)
        }}
      >
        <form className="space-y-4" onSubmit={submit}>
          <Input
            id="sales-invoice"
            label="Invoice number"
            value={draft.invoiceNumber}
            onChange={(event) => setDraft((current) => ({ ...current, invoiceNumber: event.target.value }))}
            placeholder="Optional"
          />
          <Input
            id="sales-customer"
            label={config.type === 'Credit' ? 'Customer account' : 'Customer'}
            value={draft.customer}
            onChange={(event) => setDraft((current) => ({ ...current, customer: event.target.value }))}
            required
          />
          <Input
            id="sales-date"
            label="Sale date"
            type="date"
            value={draft.date}
            onChange={(event) => setDraft((current) => ({ ...current, date: event.target.value }))}
            required
          />
          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-slate-700"><LocalizedText>Product</LocalizedText></span>
            <select
              className="h-11 w-full rounded-lg border border-slate-300 px-3 text-sm"
              value={`${draft.productId}|${draft.warehouseId}`}
              disabled={Boolean(editingSale)}
              onChange={(event) => {
                const [productId, warehouseId] = event.target.value.split('|')
                const product = availableBalances.find(
                  (item) => item.productId === productId && item.warehouseId === warehouseId,
                )
                setDraft((current) => ({
                  ...current,
                  productId,
                  warehouseId,
                  total: product ? product.sellingPrice * current.quantity : 0,
                }))
              }}
              required
            >
              {!availableBalances.length && <LocalizedOption value="">No active products with stock</LocalizedOption>}
              {(editingSale
                ? inventory.balances.filter((balance) => balance.productId === editingSale.productId && balance.warehouseId === editingSale.warehouseId)
                : availableBalances
              ).map((item) => (
                <option key={`${item.productId}-${item.warehouseId}`} value={`${item.productId}|${item.warehouseId}`}>
                  {item.productName} — {item.quantity} available
                </option>
              ))}
            </select>
          </label>
          <Input
            id="sales-quantity"
            label="Quantity"
            type="number"
            min="1"
            step="1"
            value={draft.quantity}
            onChange={(event) => updateDraftQuantity(event.target.value)}
            required
          />
          <div className="rounded-lg bg-slate-50 p-4">
            <span className="block text-xs font-semibold text-slate-500"><LocalizedText>Sale total</LocalizedText></span>
            <strong className="mt-1 block text-xl text-slate-950">
              {formatLocaleCurrency(draft.total)}
            </strong>
          </div>
          <div className="flex flex-wrap justify-end gap-2">
            <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit">
              {config.type === 'Credit' ? <CreditCard size={16} /> : <ShoppingCart size={16} />}
              Create draft
            </Button>
          </div>
        </form>
      </Modal>
    </>
  )
}
