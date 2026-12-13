import { useMemo, useState } from 'react'
import { Download, FileText, Printer, TrendingUp } from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Cell,
} from 'recharts'
import { useAuth } from '../context/AuthContext'
import { useCompany } from '../context/CompanyContext'
import {
  exportReportCsv,
  exportReportPdf,
  exportReportWord,
  getReportData,
} from '../services/reports/reportService'
import { translateUi } from '../i18n/uiText'
import { formatLocaleCurrency, formatLocaleNumber } from '../i18n/formatters'
import PageHeader from '../components/ui/PageHeader'
import Button from '../components/ui/Button'
import { Card, CardHeader } from '../components/ui/Card'
import Table from '../components/ui/Table'
import Notification from '../components/ui/Notification'

const COLORS = ['#173c72', '#b7f52a', '#4f7db8', '#f59e0b', '#22c55e']

export default function ReportsPage() {
  const { user } = useAuth()
  const { activeCompany } = useCompany()
  const [reportType, setReportType] = useState('overview')
  const [notice, setNotice] = useState('')
  const data = useMemo(
    () => getReportData(activeCompany?.id, activeCompany?.warehouses || []),
    [activeCompany?.id, activeCompany?.warehouses],
  )
  const permissions =
    user.role === 'COMPANY_ADMIN' || user.role === 'SUPER_ADMIN'
      ? ['View', 'Export', 'Print']
      : user.permissions?.['Reports and Analytics'] || []

  const reportRows =
    reportType === 'sales'
      ? data.sales
      : reportType === 'procurement'
        ? data.procurement
        : reportType === 'inventory'
          ? data.inventory
          : reportType === 'accounting'
            ? data.accounting
            : reportType === 'relationships'
              ? data.relationships
            : [
                { metric: 'Sales', value: formatLocaleCurrency(data.totals.sales) },
                { metric: 'Completed sales', value: formatLocaleCurrency(data.totals.completedSales) },
                { metric: 'Procurement', value: formatLocaleCurrency(data.totals.procurement) },
                { metric: 'Received goods', value: formatLocaleCurrency(data.totals.receivedValue) },
                { metric: 'Inventory value', value: formatLocaleCurrency(data.totals.inventoryValue) },
                { metric: 'Low-stock products', value: String(data.totals.lowStock) },
                { metric: 'Posted receivables', value: formatLocaleCurrency(data.totals.receivables) },
              ]

  let columns = []
  if (reportType === 'overview') {
    columns = [
      { key: 'metric', label: 'Metric' },
      { key: 'value', label: 'Value' },
    ]
  } else if (reportType === 'sales') {
    columns = [
      { key: 'invoiceNumber', label: 'Invoice' },
      { key: 'customer', label: 'Customer' },
      { key: 'date', label: 'Date' },
      { key: 'total', label: 'Total', render: (value) => formatLocaleCurrency(value || 0) },
      { key: 'status', label: 'Status' },
    ]
  } else if (reportType === 'procurement') {
    columns = [
      { key: 'reference', label: 'Purchase order' },
      { key: 'supplier', label: 'Supplier' },
      { key: 'date', label: 'Date' },
      { key: 'total', label: 'Total', render: (value) => formatLocaleCurrency(value || 0) },
      { key: 'status', label: 'Status' },
    ]
  } else if (reportType === 'inventory') {
    columns = [
      { key: 'productName', label: 'Product' },
      { key: 'warehouseName', label: 'Warehouse' },
      { key: 'quantity', label: 'Quantity', render: (value) => formatLocaleNumber(value || 0) },
      { key: 'minimum', label: 'Minimum', render: (value) => formatLocaleNumber(value || 0) },
    ]
  } else if (reportType === 'relationships') {
    columns = [
      { key: 'sourceType', label: 'Source' },
      { key: 'reference', label: 'Reference' },
      { key: 'sourceStatus', label: 'Status' },
      { key: 'stockLink', label: 'Inventory' },
      { key: 'accountingLink', label: 'Accounting' },
      {
        key: 'integrity',
        label: 'Integrity',
        render: (value) => (
          <span
            className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
              value === 'Complete'
                ? 'bg-emerald-50 text-emerald-700'
                : 'bg-amber-50 text-amber-700'
            }`}
          >
            {value}
          </span>
        ),
      },
    ]
  } else {
    columns = [
      { key: 'date', label: 'Date' },
      { key: 'reference', label: 'Reference' },
      { key: 'description', label: 'Description' },
      { key: 'debit', label: 'Debit', render: (value) => formatLocaleCurrency(value || 0) },
      { key: 'credit', label: 'Credit', render: (value) => formatLocaleCurrency(value || 0) },
      { key: 'status', label: 'Status' },
    ]
  }

  function exportCsv() {
    if (!permissions.includes('Export')) return
    exportReportCsv(`nexora-${reportType}-report.csv`, reportRows)
    setNotice('Report exported as CSV.')
  }

  function exportPdf() {
    if (!permissions.includes('Export')) return
    exportReportPdf(
      `nexora-${reportType}-report.pdf`,
      `${reportType[0].toUpperCase()}${reportType.slice(1)} Report`,
      reportRows,
    )
    setNotice('Report exported as PDF.')
  }

  async function exportWord() {
    if (!permissions.includes('Export')) return
    await exportReportWord(
      `nexora-${reportType}-report.docx`,
      `${reportType[0].toUpperCase()}${reportType.slice(1)} Report`,
      reportRows,
    )
    setNotice('Report exported as Word document.')
  }

  function printReport() {
    if (!permissions.includes('Print')) return
    window.print()
  }

  const summaryCards = [
    { label: 'Sales', value: formatLocaleCurrency(data.totals.sales), tone: 'lime' },
    { label: 'Completed sales', value: formatLocaleCurrency(data.totals.completedSales), tone: 'blue' },
    { label: 'Procurement', value: formatLocaleCurrency(data.totals.procurement), tone: 'blue' },
    { label: 'Inventory stock', value: `${formatLocaleNumber(data.inventory.reduce((sum, item) => sum + Number(item.quantity || 0), 0))} units`, tone: 'amber' },
    { label: 'Inventory value', value: formatLocaleCurrency(data.totals.inventoryValue), tone: 'lime' },
    { label: 'Received goods', value: formatLocaleCurrency(data.totals.receivedValue), tone: 'blue' },
  ]

  return (
    <>
      <PageHeader
        eyebrow="Reports and analytics"
        title="Business reports"
        description="Role-aware reports using synchronized company records."
        actions={
          <>
            {permissions.includes('Export') && (
              <>
                <Button variant="secondary" onClick={exportCsv}>
                  <Download size={16} />
                  CSV
                </Button>
                <Button variant="secondary" onClick={exportPdf}>
                  <FileText size={16} />
                  PDF
                </Button>
                <Button variant="secondary" onClick={exportWord}>
                  <FileText size={16} />
                  Word
                </Button>
              </>
            )}
            {permissions.includes('Print') && (
              <Button variant="secondary" onClick={printReport}>
                <Printer size={16} />
                Print
              </Button>
            )}
          </>
        }
      />
      {notice && (
        <div className="mb-5">
          <Notification type="success" message={notice} onDismiss={() => setNotice('')} />
        </div>
      )}

      <div className="mb-5 flex flex-wrap gap-2" role="tablist" aria-label={translateUi('Report type')}>
        {[
          ['overview', 'Overview'],
          ['sales', 'Sales'],
          ['procurement', 'Procurement'],
          ['inventory', 'Inventory'],
          ['accounting', 'Accounting'],
          ['relationships', 'Relationships'],
        ].map(([value, label]) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={reportType === value}
            className={`h-10 rounded-lg px-4 text-sm font-semibold transition ${
              reportType === value
                ? 'bg-[#173c72] text-white'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
            onClick={() => setReportType(value)}
          >
              {translateUi(label)}
          </button>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {summaryCards.map((card) => (
          <Card key={card.label} className="p-5">
            <span
              className={`grid h-10 w-10 place-items-center rounded-lg ${
                card.tone === 'lime'
                  ? 'bg-[#b7f52a] text-[#14283F]'
                  : card.tone === 'amber'
                    ? 'bg-amber-50 text-amber-700'
                    : 'bg-blue-50 text-[#173c72]'
              }`}
            >
              <TrendingUp size={18} />
            </span>
            <p className="mt-4 text-sm text-slate-500">{card.label}</p>
            <strong className="mt-1 block text-xl text-slate-950">{card.value}</strong>
          </Card>
        ))}
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-2">
        <Card>
          <CardHeader title="Sales workflow" description="Animated distribution by transaction status" />
          <div className="h-72 p-4">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.salesByStatus}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={95}
                  paddingAngle={3}
                  isAnimationActive
                  animationDuration={900}
                  label
                >
                  {data.salesByStatus.map((item, index) => (
                    <Cell key={item.name} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <CardHeader title="Procurement status" description="Purchase order counts by workflow stage" />
          <div className="h-72 p-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.procurementByStatus}>
                <CartesianGrid stroke="#e2e8f0" strokeDasharray="4 4" />
                <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                <Tooltip />
                <Bar
                  dataKey="value"
                  name="Purchase orders"
                  fill="#173c72"
                  radius={[6, 6, 0, 0]}
                  isAnimationActive
                  animationDuration={900}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <Card className="mt-5">
        <CardHeader
          title="Cross-module reconciliation"
          description="Sales, received procurement, and inventory values from linked operations"
        />
        <div className="h-72 p-4">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.crossModuleData}>
              <CartesianGrid stroke="#e2e8f0" strokeDasharray="4 4" />
              <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 12 }} />
              <YAxis tick={{ fill: '#64748b', fontSize: 12 }} />
              <Tooltip formatter={(value) => [formatLocaleCurrency(value), translateUi('Value')]} />
              <Bar
                dataKey="value"
                name="Related value"
                fill="#173c72"
                radius={[6, 6, 0, 0]}
                isAnimationActive
                animationDuration={900}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card className="mt-5">
        <CardHeader
          title={`${reportType[0].toUpperCase()}${reportType.slice(1)} report`}
          description="Detailed records from the active company"
        />
        <Table
          columns={columns}
          rows={reportRows}
          emptyMessage="No report records exist for this company."
        />
      </Card>
    </>
  )
}
