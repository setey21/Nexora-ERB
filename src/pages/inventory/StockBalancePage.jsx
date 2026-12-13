import { useMemo, useState } from 'react'
import { PackageCheck, Search } from 'lucide-react'
import { useCompany } from '../../context/CompanyContext'
import { inventoryService } from '../../services/inventory/inventoryService'
import PageHeader from '../../components/ui/PageHeader'
import { formatLocaleCurrency, formatLocaleNumber } from '../../i18n/formatters'
import Input from '../../components/ui/Input'
import Table from '../../components/ui/Table'
import EmptyState from '../../components/ui/EmptyState'

export default function StockBalancePage() {
  const { activeCompany } = useCompany()
  const [search, setSearch] = useState('')
  const summary = useMemo(
    () => inventoryService.getSummary(activeCompany?.id, activeCompany?.warehouses || []),
    [activeCompany?.id, activeCompany?.warehouses],
  )

  const balances = summary.balances.filter((item) =>
    `${item.productName} ${item.sku} ${item.warehouseName}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  )

  const columns = [
    {
      key: 'productName',
      label: 'Product',
      render: (value, row) => (
        <div>
          <strong className="block text-slate-900">{value}</strong>
          <span className="text-xs text-slate-500">{row.sku}</span>
        </div>
      ),
    },
    { key: 'warehouseName', label: 'Warehouse' },
    {
      key: 'quantity',
      label: 'Available',
      render: (value) => <strong className="text-slate-900">{formatLocaleNumber(value)}</strong>,
    },
    {
      key: 'minimum',
      label: 'Minimum',
      render: (value) => formatLocaleNumber(value),
    },
    {
      key: 'status',
      label: 'Condition',
      render: (_, row) =>
        row.quantity <= row.minimum ? (
          <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
            Reorder
          </span>
        ) : (
          <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
            Available
          </span>
        ),
    },
  ]

  return (
    <>
      <PageHeader
        eyebrow="Inventory workspace"
        title="Stock balance"
        description="Available quantity by product and warehouse."
      />
      <div className="mb-5 grid gap-4 sm:grid-cols-3">
        {[
          ['Total stock', `${formatLocaleNumber(summary.stockUnits)} units`],
          ['Stock value', formatLocaleCurrency(summary.stockValue)],
          ['Low stock', String(summary.lowStock)],
        ].map(([label, value]) => (
          <div key={label} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">{label}</p>
            <strong className="mt-1 block text-xl text-slate-950">{value}</strong>
          </div>
        ))}
      </div>
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 p-4">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-3 text-slate-400" size={18} />
            <Input
              id="stock-search"
              className="[&>input]:pl-10"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search product or warehouse"
            />
          </div>
        </div>
        {balances.length ? (
          <Table columns={columns} rows={balances} />
        ) : (
          <EmptyState
            icon={PackageCheck}
            title="No stock balances found"
            description="No records match this search."
          />
        )}
      </section>
    </>
  )
}
