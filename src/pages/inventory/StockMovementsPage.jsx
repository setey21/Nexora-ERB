import { useState } from 'react'
import { ArrowDownToLine, ArrowUpFromLine, Plus } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useCompany } from '../../context/CompanyContext'
import { inventoryService } from '../../services/inventory/inventoryService'
import PageHeader from '../../components/ui/PageHeader'
import Button from '../../components/ui/Button'
import Modal from '../../components/ui/Modal'
import Input from '../../components/ui/Input'
import Notification from '../../components/ui/Notification'
import Table from '../../components/ui/Table'

export default function StockMovementsPage() {
  const { user } = useAuth()
  const { activeCompany } = useCompany()
  const [open, setOpen] = useState(false)
  const [notice, setNotice] = useState('')
  const [draft, setDraft] = useState({
    type: 'Stock in',
    productId: 'prod-1',
    warehouseId: 'warehouse-main',
    quantity: '',
    reference: '',
  })
  const [summary, setSummary] = useState(() =>
    inventoryService.getSummary(activeCompany?.id),
  )
  const canCreate =
    user.role === 'COMPANY_ADMIN' ||
    user.role === 'SUPER_ADMIN' ||
    (user.permissions?.Inventory || []).includes('Create')

  const columns = [
    { key: 'reference', label: 'Reference' },
    { key: 'date', label: 'Date', render: (value) => new Date(value).toLocaleString() },
    { key: 'type', label: 'Movement' },
    { key: 'productName', label: 'Product' },
    { key: 'warehouseName', label: 'Warehouse' },
    { key: 'quantity', label: 'Quantity', render: (value) => Number(value).toLocaleString() },
    { key: 'status', label: 'Status' },
  ]

  function submit(event) {
    event.preventDefault()
    try {
      inventoryService.recordMovement(activeCompany.id, draft)
      setNotice('Stock movement posted. Balances and ledger were updated.')
      setDraft({
        type: 'Stock in',
        productId: 'prod-1',
        warehouseId: 'warehouse-main',
        quantity: '',
        reference: '',
      })
      setSummary(inventoryService.getSummary(activeCompany?.id))
      setOpen(false)
    } catch (error) {
      setNotice(error.message)
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Inventory workspace"
        title="Stock movements"
        description="Post stock in, stock out, and stock adjustments."
        actions={
          canCreate ? (
            <Button onClick={() => setOpen(true)}>
              <Plus size={16} />
              Record movement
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
        <Table columns={columns} rows={summary.movements} />
      </section>
      <Modal
        open={open}
        title="Record stock movement"
        description="This posted movement updates the stock balance immediately."
        onClose={() => setOpen(false)}
      >
        <form className="space-y-4" onSubmit={submit}>
          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-slate-700">Movement type</span>
            <select
              className="h-11 w-full rounded-lg border border-slate-300 px-3 text-sm"
              value={draft.type}
              onChange={(event) => setDraft((current) => ({ ...current, type: event.target.value }))}
            >
              <option>Stock in</option>
              <option>Stock out</option>
              <option>Stock adjustment increase</option>
              <option>Stock adjustment decrease</option>
            </select>
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-slate-700">Product</span>
            <select
              className="h-11 w-full rounded-lg border border-slate-300 px-3 text-sm"
              value={draft.productId}
              onChange={(event) => setDraft((current) => ({ ...current, productId: event.target.value }))}
            >
              {summary.balances.map((item) => (
                <option key={item.productId} value={item.productId}>
                  {item.productName}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-slate-700">Warehouse</span>
            <select
              className="h-11 w-full rounded-lg border border-slate-300 px-3 text-sm"
              value={draft.warehouseId}
              onChange={(event) => setDraft((current) => ({ ...current, warehouseId: event.target.value }))}
            >
              {summary.balances
                .filter((item) => item.productId === draft.productId)
                .map((item) => (
                  <option key={item.warehouseId} value={item.warehouseId}>
                    {item.warehouseName}
                  </option>
                ))}
            </select>
          </label>
          <Input
            id="movement-quantity"
            label="Quantity"
            type="number"
            min="1"
            value={draft.quantity}
            onChange={(event) => setDraft((current) => ({ ...current, quantity: event.target.value }))}
            required
          />
          <Input
            id="movement-reference"
            label="Reference"
            value={draft.reference}
            onChange={(event) => setDraft((current) => ({ ...current, reference: event.target.value }))}
          />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit">
              {draft.type === 'Stock out' ? <ArrowUpFromLine size={16} /> : <ArrowDownToLine size={16} />}
              Post movement
            </Button>
          </div>
        </form>
      </Modal>
    </>
  )
}
