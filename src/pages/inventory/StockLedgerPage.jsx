import { useMemo } from 'react'
import { useCompany } from '../../context/CompanyContext'
import { inventoryService } from '../../services/inventory/inventoryService'
import PageHeader from '../../components/ui/PageHeader'
import Table from '../../components/ui/Table'
import EmptyState from '../../components/ui/EmptyState'
import { formatLocaleDate, formatLocaleNumber } from '../../i18n/formatters'

export default function StockLedgerPage() {
  const { activeCompany } = useCompany()
  const summary = useMemo(
    () => inventoryService.getSummary(activeCompany?.id, activeCompany?.warehouses || []),
    [activeCompany?.id, activeCompany?.warehouses],
  )

  const columns = [
    { key: 'reference', label: 'Reference' },
    { key: 'date', label: 'Date', render: (value) => formatLocaleDate(value, { dateStyle: 'medium', timeStyle: 'short' }) },
    { key: 'type', label: 'Movement' },
    { key: 'productName', label: 'Product' },
    { key: 'warehouseName', label: 'Warehouse' },
    {
      key: 'quantity',
      label: 'Quantity',
      render: (value, row) => (
        <strong className={row.type === 'Stock out' ? 'text-red-700' : 'text-emerald-700'}>
          {row.type === 'Stock out' ? '-' : '+'}
          {formatLocaleNumber(value)}
        </strong>
      ),
    },
    { key: 'status', label: 'Status' },
  ]

  return (
    <>
      <PageHeader
        eyebrow="Inventory workspace"
        title="Stock ledger"
        description="Posted inventory movements in chronological order."
      />
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {summary.movements.length ? (
          <Table columns={columns} rows={summary.movements} />
        ) : (
          <div className="p-5">
            <EmptyState title="No stock movements" description="Posted movements will appear here." />
          </div>
        )}
      </section>
    </>
  )
}
