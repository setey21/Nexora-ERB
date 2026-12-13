import { useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Calculator, Landmark, ReceiptText, Scale } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useCompany } from '../context/CompanyContext'
import { getAccountingSummary, getTrialBalance } from '../services/accounting/accountingService'
import PageHeader from '../components/ui/PageHeader'
import { Card, CardHeader } from '../components/ui/Card'
import Table from '../components/ui/Table'
import EmptyState from '../components/ui/EmptyState'
import { translateUi } from '../i18n/uiText'
import { formatLocaleCurrency } from '../i18n/formatters'

const MODULE_TITLES = {
  'chart-of-accounts': 'Chart of Accounts',
  'journal-entries': 'Journal Entries',
  'general-ledger': 'General Ledger',
  receivables: 'Accounts Receivable',
  payables: 'Accounts Payable',
  'customer-receipts': 'Customer Receipts',
  'supplier-payments': 'Supplier Payments',
  expenses: 'Expense Management',
  'bank-accounts': 'Bank Accounts',
  reconciliation: 'Bank Reconciliation',
  tax: 'Tax Management',
  'trial-balance': 'Trial Balance',
  'profit-and-loss': 'Profit and Loss',
  'balance-sheet': 'Balance Sheet',
  'cash-flow': 'Cash Flow Statement',
  periods: 'Accounting Periods',
  'fiscal-year': 'Fiscal Year Management',
  'financial-audit': 'Financial Audit Trail',
  payments: 'Payments',
}

export default function AccountingWorkspacePage() {
  const location = useLocation()
  const moduleKey = location.pathname.split('/').filter(Boolean).pop()
  const title = MODULE_TITLES[moduleKey] || 'Accounting'
  const { user } = useAuth()
  const { activeCompany } = useCompany()
  const [period] = useState('Current period')
  const summary = useMemo(
    () => getAccountingSummary(activeCompany?.id, activeCompany?.warehouses || []),
    [activeCompany?.id, activeCompany?.warehouses],
  )
  const trialBalance = useMemo(
    () => getTrialBalance(activeCompany?.id, activeCompany?.warehouses || []),
    [activeCompany?.id, activeCompany?.warehouses],
  )
  const permissions =
    user.role === 'COMPANY_ADMIN' || user.role === 'SUPER_ADMIN'
      ? ['View', 'Create', 'Approve', 'Post', 'Reverse', 'Export']
      : user.permissions?.Accounting || []

  const postedEntries = summary.posted
  const columns =
    moduleKey === 'trial-balance'
      ? [
          { key: 'account', label: 'Account' },
          { key: 'debit', label: 'Debit', render: (value) => formatLocaleCurrency(value) },
          { key: 'credit', label: 'Credit', render: (value) => formatLocaleCurrency(value) },
        ]
      : [
          { key: 'date', label: 'Date' },
          { key: 'reference', label: 'Reference' },
          { key: 'description', label: 'Description' },
          { key: 'debit', label: 'Debit', render: (value) => formatLocaleCurrency(value || 0) },
          { key: 'credit', label: 'Credit', render: (value) => formatLocaleCurrency(value || 0) },
          { key: 'status', label: 'Status' },
        ]
  const rows = moduleKey === 'trial-balance' ? trialBalance.totals : postedEntries

  return (
    <>
      <PageHeader
        eyebrow="Accounting workspace"
        title={title}
        description={`${activeCompany?.name || 'Company'} · ${period}`}
      />
      {moduleKey !== 'trial-balance' && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { label: 'Cash and bank', value: formatLocaleCurrency(summary.cashAndBanks), icon: Landmark },
            { label: 'Accounts receivable', value: formatLocaleCurrency(summary.receivables), icon: ReceiptText },
            { label: 'Accounts payable', value: formatLocaleCurrency(summary.payables), icon: Calculator },
            { label: 'Pending entries', value: String(summary.pending.length), icon: Scale },
          ].map(({ label, value, icon: Icon }) => (
            <Card key={label} className="nexora-enter p-5">
              <span className="grid h-10 w-10 place-items-center rounded-lg bg-blue-50 text-[#173c72]">
                <Icon size={18} />
              </span>
              <p className="mt-4 text-sm text-slate-500">{translateUi(label)}</p>
              <strong className="mt-1 block text-xl text-slate-950">{value}</strong>
            </Card>
          ))}
        </div>
      )}

      {permissions.includes('View') ? (
        <Card className="mt-5">
          <CardHeader
            title={moduleKey === 'trial-balance' ? 'Trial balance totals' : title}
            description={
              moduleKey === 'trial-balance'
                ? `${translateUi('Debit')} ${formatLocaleCurrency(trialBalance.debit)} · ${translateUi('Credit')} ${formatLocaleCurrency(trialBalance.credit)}`
                : 'Posted records only'
            }
          />
          {rows.length > 0 ? (
            <Table
              columns={columns}
              rows={rows}
              emptyMessage="No authorized accounting records exist."
            />
          ) : (
            <div className="p-5">
              <EmptyState
                title="No accounting records"
                description="This module has no posted records for the active company."
              />
            </div>
          )}
        </Card>
      ) : (
        <div className="mt-5">
          <EmptyState
            title="Access not granted"
            description="Your role does not have permission to view this accounting module."
          />
        </div>
      )}
    </>
  )
}
