import { useState } from 'react'
import { Plus, RotateCcw, ShoppingCart } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useCompany } from '../context/CompanyContext'
import { useCoreData } from '../hooks/useCoreData'
import { inventoryService } from '../services/inventory/inventoryService'
import PageHeader from '../components/ui/PageHeader'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import Modal from '../components/ui/Modal'
import Notification from '../components/ui/Notification'
import LocalizedOption from '../components/ui/LocalizedOption'
import Table from '../components/ui/Table'
import { coreDataService } from '../services/core/coreDataService'
import LocalizedText from '../components/ui/LocalizedText'
import { formatLocaleCurrency } from '../i18n/formatters'

const STATUS_TRANSITIONS = {
  Draft: 'Confirmed',
  Confirmed: 'Completed',
  Completed: 'Returned',
  Returned: null,
  Cancelled: null,
}

export default function SalesPage() {
  const { user } = useAuth()
  const { activeCompany } = useCompany()
  const { records: sales, create, update } = useCoreData('sales')
  const inventory = inventoryService.getSummary(activeCompany?.id, activeCompany?.warehouses || [])
  const availableBalances = inventory.balances.filter(
    (balance) => balance.status !== 'Inactive' && Number(balance.quantity) > 0,
  )
  const [open, setOpen] = useState(false)
  const [notice, setNotice] = useState('')
  const [draft, setDraft] = useState(() => ({
    invoiceNumber: '',
    customer: '',
    date: new Date().toISOString().slice(0, 10),
    productId: availableBalances[0]?.productId || '',
    warehouseId: availableBalances[0]?.warehouseId || '',
    quantity: 1,
    total: 0,
  }))

  const permissions =
    user.role === 'COMPANY_ADMIN' || user.role === 'SUPER_ADMIN'
      ? ['View', 'Create', 'Edit', 'Approve', 'Reject', 'Print']
      : user.permissions?.Sales || []
  const canCreate = permissions.includes('Create')
  const canApprove = permissions.includes('Approve')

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

  columns.push({
    key: 'actions',
    label: 'Actions',
    render: (_, sale) => {
      const next = STATUS_TRANSITIONS[sale.status || 'Draft']
      if (!next) return null
      const canAdvance = sale.status === 'Draft' || sale.status === 'Confirmed' ? canApprove : canApprove
      if (!canAdvance) return null
      return (
        <div className="flex gap-2">
          {sale.status === 'Completed' ? (
            <Button
              size="sm"
              variant="secondary"
              onClick={() => advanceSale(sale, 'Returned')}
            >
              <RotateCcw size={14} />
              Return sale
            </Button>
          ) : (
            <Button size="sm" variant="secondary" onClick={() => advanceSale(sale, next)}>
              {next}
            </Button>
          )}
        </div>
      )
    },
  })

  function selectedProduct() {
    return availableBalances.find(
      (item) => item.productId === draft.productId && item.warehouseId === draft.warehouseId,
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
      const product = selectedProduct()
      if (!product) throw new Error('Select an available product.')
      if (!draft.customer.trim()) throw new Error('Enter a customer name.')
      if (draft.quantity <= 0) throw new Error('Enter a quantity greater than zero.')
      if (draft.quantity > product.quantity) {
        throw new Error('The sale quantity exceeds the available stock.')
      }
      create({
        ...draft,
        invoiceNumber: draft.invoiceNumber.trim() || `INV-${Date.now().toString().slice(-6)}`,
        productName: product.productName,
        warehouseId: product.warehouseId,
        status: 'Draft',
      })
      setDraft({
        invoiceNumber: '',
        customer: '',
        date: new Date().toISOString().slice(0, 10),
        productId: availableBalances[0]?.productId || '',
        warehouseId: availableBalances[0]?.warehouseId || '',
        quantity: 1,
        total: 0,
      })
      setNotice('Sales draft created.')
      setOpen(false)
    } catch (error) {
      setNotice(error.message)
    }
  }

  function advanceSale(sale, status) {
    try {
      if (status === 'Completed' && sale.status === 'Confirmed') {
        inventoryService.recordMovement(activeCompany.id, {
          type: 'Stock out',
          productId: sale.productId,
          warehouseId: sale.warehouseId,
          quantity: sale.quantity,
          reference: sale.invoiceNumber,
        })
        coreDataService.recordLinkedJournal(activeCompany.id, {
          reference: sale.invoiceNumber,
          description: `Sales receivable and revenue for ${sale.customer}`,
          amount: sale.total,
          sourceType: 'sale',
          sourceId: sale.id,
        })
      }
      if (status === 'Returned' && sale.status === 'Completed') {
        inventoryService.recordMovement(activeCompany.id, {
          type: 'Stock in',
          productId: sale.productId,
          warehouseId: sale.warehouseId,
          quantity: sale.quantity,
          reference: `RETURN-${sale.invoiceNumber}`,
        })
        coreDataService.reverseLinkedJournal(activeCompany.id, {
          reference: sale.invoiceNumber,
          description: `Reversal of completed sale ${sale.invoiceNumber}`,
          amount: sale.total,
          sourceType: 'sale',
          sourceId: sale.id,
        })
      }
      update(sale.id, { status })
      setNotice(`Sale changed to ${status}.`)
    } catch (error) {
      setNotice(error.message)
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Sales workspace"
        title="Sales"
        description="Create sales and manage Draft → Confirmed → Completed → Returned."
        actions={
          canCreate ? (
            <Button onClick={() => setOpen(true)}>
              <Plus size={16} />
              New sale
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
        <Table columns={columns} rows={sales} emptyMessage="No sales exist for this company." />
      </section>

      <Modal open={open} title="New sale" description="The stock is deducted only after completion." onClose={() => setOpen(false)}>
        <form className="space-y-4" onSubmit={submit}>
          <Input
            id="invoice-number"
            label="Invoice number"
            value={draft.invoiceNumber}
            onChange={(event) => setDraft((current) => ({ ...current, invoiceNumber: event.target.value }))}
            placeholder="Optional"
          />
          <Input
            id="customer"
            label="Customer"
            value={draft.customer}
            onChange={(event) => setDraft((current) => ({ ...current, customer: event.target.value }))}
            required
          />
          <Input
            id="sale-date"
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
              {availableBalances.map((item) => (
                <LocalizedOption key={`${item.productId}-${item.warehouseId}`} value={`${item.productId}|${item.warehouseId}`} translate={false}>
                  {item.productName} — {item.quantity} available
                </LocalizedOption>
              ))}
            </select>
          </label>
          <Input
            id="sale-quantity"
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
              <ShoppingCart size={16} />
              Create draft
            </Button>
          </div>
        </form>
      </Modal>
    </>
  )
}
