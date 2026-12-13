import { useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useCompany } from '../../context/CompanyContext'
import { inventoryService } from '../../services/inventory/inventoryService'
import PageHeader from '../../components/ui/PageHeader'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import Modal from '../../components/ui/Modal'
import Notification from '../../components/ui/Notification'
import Table from '../../components/ui/Table'
import LocalizedOption from '../../components/ui/LocalizedOption'
import LocalizedText from '../../components/ui/LocalizedText'
import { formatLocaleNumber } from '../../i18n/formatters'

const operationConfig = {
  'goods-receiving': {
    title: 'Goods Receiving',
    operationType: 'Goods Receiving',
    description: 'Receive approved purchase deliveries and post accepted goods to stock.',
  },
  'store-request': {
    title: 'Store Request',
    operationType: 'Store Request',
    description: 'Submit, approve, and issue internal stock requests.',
  },
  'store-issue': {
    title: 'Store Issue',
    operationType: 'Store Issue',
    description: 'Issue stock for an authorized internal or departmental need.',
  },
  'store-transfer': {
    title: 'Store Transfer',
    operationType: 'Store Transfer',
    description: 'Move stock between warehouses without changing company-wide quantity.',
  },
  'store-return': {
    title: 'Store Return',
    operationType: 'Store Return',
    description: 'Return usable stock to the receiving warehouse.',
  },
  'stock-adjustment': {
    title: 'Stock Adjustment',
    operationType: 'Stock Adjustment',
    description: 'Increase or decrease stock through a controlled adjustment.',
  },
  'item-consumption': {
    title: 'Item Consumption',
    operationType: 'Item Consumption',
    description: 'Record stock consumed internally and post it to the ledger.',
  },
}

export default function InventoryOperationsPage() {
  const location = useLocation()
  const operationKey = location.pathname.split('/').pop()
  const config = operationConfig[operationKey]
  const { user } = useAuth()
  const { activeCompany } = useCompany()
  const [open, setOpen] = useState(false)
  const [notice, setNotice] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)
  const summary = useMemo(
    () => inventoryService.getSummary(activeCompany?.id, activeCompany?.warehouses || []),
    [activeCompany?.id, activeCompany?.warehouses, refreshKey],
  )
  const operations = useMemo(
    () => inventoryService.getOperations(activeCompany?.id, config?.operationType),
    [activeCompany?.id, config?.operationType, refreshKey],
  )
  const [draft, setDraft] = useState(() => ({
    date: new Date().toISOString().slice(0, 10),
    reference: '',
    productId: '',
    warehouseId: '',
    destinationWarehouseId: '',
    quantity: 1,
    reason: '',
    requestedBy: '',
    adjustmentType: 'Increase',
  }))

  if (!config) return null

  const canCreate =
    user.role === 'COMPANY_ADMIN' ||
    user.role === 'SUPER_ADMIN' ||
    (user.permissions?.Inventory || []).includes('Create')
  const canApprove =
    user.role === 'COMPANY_ADMIN' ||
    user.role === 'SUPER_ADMIN' ||
    (user.permissions?.Inventory || []).includes('Approve')

  const columns = [
    { key: 'reference', label: 'Reference' },
    { key: 'date', label: 'Date' },
    { key: 'productName', label: 'Product', render: (value) => value || '—' },
    { key: 'warehouseName', label: 'Warehouse', render: (value) => value || '—' },
    {
      key: 'destinationWarehouseName',
      label: 'Destination',
      render: (value) => value || '—',
    },
    { key: 'quantity', label: 'Quantity', render: (value) => formatLocaleNumber(value || 0) },
    { key: 'reason', label: 'Reason', render: (value) => value || '—' },
    { key: 'status', label: 'Status' },
  ]

  if (config.operationType === 'Store Request') {
    columns.push({
      key: 'actions',
      label: 'Actions',
      render: (_, row) => {
        if (!canApprove || !['Submitted', 'Approved'].includes(row.status)) return null
        const isApproved = row.status === 'Approved'
        return (
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              try {
                if (isApproved) inventoryService.issueStoreRequest(activeCompany.id, row.id)
                else inventoryService.approveStoreRequest(activeCompany.id, row.id)
                setRefreshKey((value) => value + 1)
                setNotice(isApproved ? 'Store request issued and stock updated.' : 'Store request approved.')
              } catch (error) {
                setNotice(error.message)
              }
            }}
          >
            {isApproved ? 'Issue stock' : 'Approve'}
          </Button>
        )
      },
    })
  }

  function submit(event) {
    event.preventDefault()
    try {
      const balance = summary.balances.find(
        (item) =>
          item.productId === draft.productId &&
          item.warehouseId === draft.warehouseId,
      )
      const destination = activeCompany.warehouses.find(
        (item) => item.id === draft.destinationWarehouseId,
      )
      inventoryService.createOperation(activeCompany.id, {
        ...draft,
        productName: balance?.productName,
        warehouseName: balance?.warehouseName,
        destinationWarehouseName: destination?.name,
        operationType: config.operationType,
      })
      setNotice(`${config.title} record posted successfully.`)
      setRefreshKey((value) => value + 1)
      setOpen(false)
      setDraft({
        date: new Date().toISOString().slice(0, 10),
        reference: '',
        productId: '',
        warehouseId: '',
        destinationWarehouseId: '',
        quantity: 1,
        reason: '',
        requestedBy: '',
        adjustmentType: 'Increase',
      })
    } catch (error) {
      setNotice(error.message)
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Inventory workspace"
        title={config.title}
        description={config.description}
        actions={
          canCreate ? (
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
          rows={operations}
          emptyMessage={`No ${config.title.toLowerCase()} records exist for this company.`}
        />
      </section>

      <Modal
        open={open}
        title={`New ${config.title.toLowerCase()}`}
        description={config.description}
        onClose={() => setOpen(false)}
      >
        <form className="space-y-4" onSubmit={submit}>
          <Input
            id="operation-reference"
            label="Reference"
            value={draft.reference}
            onChange={(event) => setDraft((current) => ({ ...current, reference: event.target.value }))}
            placeholder="Optional"
          />
          <Input
            id="operation-date"
            label="Date"
            type="date"
            value={draft.date}
            onChange={(event) => setDraft((current) => ({ ...current, date: event.target.value }))}
            required
          />

          <label className="block">
                <span className="mb-2 block text-sm font-semibold text-slate-700"><LocalizedText>Product</LocalizedText></span>
                <select
                  className="h-11 w-full rounded-lg border border-slate-300 px-3 text-sm"
                  value={draft.productId}
                  onChange={(event) => setDraft((current) => ({ ...current, productId: event.target.value }))}
                  required
                >
                  <LocalizedOption value="">Select product</LocalizedOption>
                  {[...new Map(summary.balances
                    .filter((item) => item.status !== 'Inactive')
                    .map((item) => [item.productId, item])).values()].map((item) => (
                    <LocalizedOption key={item.productId} value={item.productId} translate={false}>
                      {item.productName}
                    </LocalizedOption>
                  ))}
                </select>
          </label>
          <label className="block">
                <span className="mb-2 block text-sm font-semibold text-slate-700">
                  {config.operationType === 'Store Transfer' ? 'Source warehouse' : 'Warehouse'}
                </span>
                <select
                  className="h-11 w-full rounded-lg border border-slate-300 px-3 text-sm"
                  value={draft.warehouseId}
                  onChange={(event) => setDraft((current) => ({ ...current, warehouseId: event.target.value }))}
                  required
                >
                  <LocalizedOption value="">Select warehouse</LocalizedOption>
                  {activeCompany.warehouses.map((warehouse) => (
                    <LocalizedOption key={warehouse.id} value={warehouse.id} translate={false}>
                      {warehouse.name}
                    </LocalizedOption>
                  ))}
                </select>
          </label>

          {config.operationType === 'Store Transfer' && (
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-slate-700"><LocalizedText>Destination warehouse</LocalizedText></span>
              <select
                className="h-11 w-full rounded-lg border border-slate-300 px-3 text-sm"
                value={draft.destinationWarehouseId}
                onChange={(event) => setDraft((current) => ({ ...current, destinationWarehouseId: event.target.value }))}
                required
              >
                <LocalizedOption value="">Select destination</LocalizedOption>
                {activeCompany.warehouses.map((warehouse) => (
                  <LocalizedOption key={warehouse.id} value={warehouse.id} translate={false}>
                    {warehouse.name}
                  </LocalizedOption>
                ))}
              </select>
            </label>
          )}

          {config.operationType === 'Stock Adjustment' && (
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-slate-700"><LocalizedText>Adjustment</LocalizedText></span>
              <select
                className="h-11 w-full rounded-lg border border-slate-300 px-3 text-sm"
                value={draft.adjustmentType}
                onChange={(event) => setDraft((current) => ({ ...current, adjustmentType: event.target.value }))}
              >
                <LocalizedOption>Increase</LocalizedOption>
                <LocalizedOption>Decrease</LocalizedOption>
              </select>
            </label>
          )}

          {config.operationType === 'Store Request' && (
            <Input
              id="requested-by"
              label="Requested by"
              value={draft.requestedBy}
              onChange={(event) => setDraft((current) => ({ ...current, requestedBy: event.target.value }))}
              required
            />
          )}

          <Input
            id="operation-quantity"
            label="Quantity"
            type="number"
            min="1"
            step="1"
            value={draft.quantity}
            onChange={(event) => setDraft((current) => ({ ...current, quantity: event.target.value }))}
            required
          />
          <Input
            id="operation-reason"
            label="Reason or note"
            value={draft.reason}
            onChange={(event) => setDraft((current) => ({ ...current, reason: event.target.value }))}
          />
          <div className="flex flex-wrap justify-end gap-2">
            <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit">Save and post</Button>
          </div>
        </form>
      </Modal>
    </>
  )
}
