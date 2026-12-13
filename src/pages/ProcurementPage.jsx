import { useState } from 'react'
import { PackagePlus, Plus } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useCompany } from '../context/CompanyContext'
import { useCoreData } from '../hooks/useCoreData'
import { inventoryService } from '../services/inventory/inventoryService'
import PageHeader from '../components/ui/PageHeader'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import Modal from '../components/ui/Modal'
import Notification from '../components/ui/Notification'
import Table from '../components/ui/Table'
import LocalizedOption from '../components/ui/LocalizedOption'
import { coreDataService } from '../services/core/coreDataService'
import LocalizedText from '../components/ui/LocalizedText'
import { formatLocaleCurrency, formatLocaleNumber } from '../i18n/formatters'

const STATUS_TRANSITIONS = {
  Draft: 'Submitted',
  Submitted: 'Approved',
  Approved: 'Partially Received',
  'Partially Received': 'Completed',
  Completed: null,
  Cancelled: null,
}

export default function ProcurementPage() {
  const { user } = useAuth()
  const { activeCompany } = useCompany()
  const { records: orders, create, update } = useCoreData('procurement')
  const inventory = inventoryService.getSummary(activeCompany?.id, activeCompany?.warehouses || [])
  const purchasableBalances = inventory.balances.filter((item) => item.status !== 'Inactive')
  const defaultProductBalance = purchasableBalances[0]
  const [open, setOpen] = useState(false)
  const [receiveOpen, setReceiveOpen] = useState(false)
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [notice, setNotice] = useState('')
  const [draft, setDraft] = useState(() => ({
    reference: '',
    supplier: '',
    date: new Date().toISOString().slice(0, 10),
    productId: defaultProductBalance?.productId || '',
    warehouseId: defaultProductBalance?.warehouseId || '',
    quantity: 1,
    total: 0,
  }))
  const [receiptQuantity, setReceiptQuantity] = useState(1)

  const permissions =
    user.role === 'COMPANY_ADMIN' || user.role === 'SUPER_ADMIN'
      ? ['View', 'Create', 'Approve']
      : user.permissions?.Procurement || []
  const canCreate = permissions.includes('Create')
  const canApprove = permissions.includes('Approve')

  const columns = [
    { key: 'reference', label: 'Purchase order' },
    { key: 'supplier', label: 'Supplier' },
    { key: 'date', label: 'Date' },
    { key: 'productName', label: 'Product', render: (value) => value || '—' },
    { key: 'quantity', label: 'Quantity', render: (value) => value || '—' },
    {
      key: 'receivedQuantity',
      label: 'Received',
      render: (value) => formatLocaleNumber(value || 0),
    },
    {
      key: 'total',
      label: 'Total',
      render: (value) => formatLocaleCurrency(value || 0),
    },
    {
      key: 'status',
      label: 'Status',
      render: (value) => (
        <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
          {value || 'Draft'}
        </span>
      ),
    },
  ]

  columns.push({
    key: 'actions',
    label: 'Actions',
    render: (_, order) => {
      const next = STATUS_TRANSITIONS[order.status || 'Draft']
      if (!next) return null
      return (
        <div className="flex gap-2">
          {order.status === 'Approved' || order.status === 'Partially Received' ? (
            canApprove ? (
              <Button
                size="sm"
                variant="secondary"
                onClick={() => {
                  setSelectedOrder(order)
                  setReceiptQuantity(1)
                  setReceiveOpen(true)
                }}
              >
                <PackagePlus size={14} />
                Receive goods
              </Button>
            ) : null
          ) : (
            canApprove && (
              <Button
                size="sm"
                variant="secondary"
                onClick={() => advanceOrder(order, next)}
              >
                {next}
              </Button>
            )
          )}
        </div>
      )
    },
  })

  function selectedProduct() {
    return inventory.balances.find(
      (item) =>
        item.productId === draft.productId &&
        item.warehouseId === draft.warehouseId &&
        item.status !== 'Inactive',
    )
  }

  function submit(event) {
    event.preventDefault()
    try {
      const product = selectedProduct()
      if (!product) throw new Error('Select a product.')
      if (!draft.supplier.trim()) throw new Error('Enter a supplier name.')
      if (draft.quantity <= 0) throw new Error('Enter a quantity greater than zero.')
      create({
        ...draft,
        reference: draft.reference.trim() || `PO-${Date.now().toString().slice(-6)}`,
        productName: product.productName,
        warehouseId: product.warehouseId,
        receivedQuantity: 0,
        status: 'Draft',
      })
      setDraft({
        reference: '',
        supplier: '',
        date: new Date().toISOString().slice(0, 10),
        productId: defaultProductBalance?.productId || '',
        warehouseId: defaultProductBalance?.warehouseId || '',
        quantity: 1,
        total: 0,
      })
      setNotice('Purchase draft created.')
      setOpen(false)
    } catch (error) {
      setNotice(error.message)
    }
  }

  function advanceOrder(order, status) {
    update(order.id, { status })
    setNotice(`Purchase order changed to ${status}.`)
  }

  function submitReceipt(event) {
    event.preventDefault()
    try {
      if (!selectedOrder) throw new Error('Select a purchase order.')
      const quantity = Number(receiptQuantity)
      const remaining = Number(selectedOrder.quantity) - Number(selectedOrder.receivedQuantity || 0)
      if (quantity <= 0) throw new Error('Enter a received quantity greater than zero.')
      if (quantity > remaining) throw new Error('Received quantity exceeds the outstanding quantity.')

      inventoryService.recordMovement(activeCompany.id, {
        type: 'Stock in',
        productId: selectedOrder.productId,
        warehouseId: selectedOrder.warehouseId,
        quantity,
        reference: `GRN-${selectedOrder.reference}`,
      })
      const received = Number(selectedOrder.receivedQuantity || 0) + quantity
      const status = received >= Number(selectedOrder.quantity)
        ? 'Completed'
        : 'Partially Received'
      update(selectedOrder.id, { receivedQuantity: received, status })
      const unitCost = Number(selectedOrder.quantity)
        ? Number(selectedOrder.total || 0) / Number(selectedOrder.quantity)
        : 0
      coreDataService.recordLinkedJournal(activeCompany.id, {
        reference: `GRN-${selectedOrder.reference}`,
        description: `Goods receipt payable for ${selectedOrder.supplier}`,
        amount: quantity * unitCost,
        sourceType: 'goods_receipt',
        sourceId: selectedOrder.id,
      })
      setNotice(`Goods received. Purchase order is ${status}.`)
      setReceiveOpen(false)
      setSelectedOrder(null)
    } catch (error) {
      setNotice(error.message)
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Procurement workspace"
        title="Procurement"
        description="Manage Draft → Submitted → Approved → Partially Received → Completed."
        actions={
          canCreate ? (
            <Button onClick={() => setOpen(true)}>
              <Plus size={16} />
              New purchase order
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
        <Table columns={columns} rows={orders} emptyMessage="No purchase orders exist for this company." />
      </section>

      <Modal open={open} title="New purchase order" description="Create a frontend purchase draft." onClose={() => setOpen(false)}>
        <form className="space-y-4" onSubmit={submit}>
          <Input
            id="po-reference"
            label="Purchase order reference"
            value={draft.reference}
            onChange={(event) => setDraft((current) => ({ ...current, reference: event.target.value }))}
            placeholder="Optional"
          />
          <Input
            id="supplier"
            label="Supplier"
            value={draft.supplier}
            onChange={(event) => setDraft((current) => ({ ...current, supplier: event.target.value }))}
            required
          />
          <Input
            id="po-date"
            label="Order date"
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
                setDraft((current) => ({ ...current, productId, warehouseId }))
              }}
              required
            >
              {!purchasableBalances.length && (
                <LocalizedOption value="">No active products available</LocalizedOption>
              )}
              {purchasableBalances.map((item) => (
                <LocalizedOption key={`${item.productId}-${item.warehouseId}`} value={`${item.productId}|${item.warehouseId}`} translate={false}>
                  {item.productName} — {item.warehouseName}
                </LocalizedOption>
              ))}
            </select>
          </label>
          <Input
            id="po-quantity"
            label="Ordered quantity"
            type="number"
            min="1"
            step="1"
            value={draft.quantity}
            onChange={(event) => {
              const quantity = Number(event.target.value)
              const product = selectedProduct()
              setDraft((current) => ({
                ...current,
                quantity,
                total: product ? product.sellingPrice * quantity : 0,
              }))
            }}
            required
          />
          <Input
            id="po-total"
            label="Estimated total"
            type="number"
            min="0"
            value={draft.total}
            onChange={(event) => setDraft((current) => ({ ...current, total: Number(event.target.value) }))}
            required
          />
          <div className="flex flex-wrap justify-end gap-2">
            <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit">Create draft</Button>
          </div>
        </form>
      </Modal>

      <Modal open={receiveOpen} title="Receive goods" description={selectedOrder ? `${selectedOrder.reference} · ${selectedOrder.quantity} ordered` : ''} onClose={() => setReceiveOpen(false)}>
        <form className="space-y-4" onSubmit={submitReceipt}>
          <Input
            id="received-quantity"
            label="Accepted quantity"
            type="number"
            min="1"
            step="1"
            value={receiptQuantity}
            onChange={(event) => setReceiptQuantity(event.target.value)}
            required
          />
          <div className="flex flex-wrap justify-end gap-2">
            <Button variant="secondary" onClick={() => setReceiveOpen(false)}>Cancel</Button>
            <Button type="submit">Post goods receipt</Button>
          </div>
        </form>
      </Modal>
    </>
  )
}
