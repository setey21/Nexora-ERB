import { coreDataService } from '../core/coreDataService'
import { inventoryService } from '../inventory/inventoryService'

export function getAccountingSummary(businessId, warehouses = []) {
  const entries = coreDataService.list(businessId, 'accounting')
  const sales = coreDataService.list(businessId, 'sales')
  const procurement = coreDataService.list(businessId, 'procurement')
  const inventory = inventoryService.getSummary(businessId, warehouses)
  const posted = entries.filter((item) => item.status === 'Posted')
  const pending = entries.filter((item) => item.status === 'Draft' || item.status === 'Approved')

  const debit = posted.reduce((sum, item) => sum + Number(item.debit || 0), 0)
  const credit = posted.reduce((sum, item) => sum + Number(item.credit || 0), 0)
  const openingEntries = posted.filter((item) => !item.sourceType)
  const openingCash = openingEntries.reduce(
    (sum, item) => sum + Number(item.debit || 0),
    0,
  )
  const salesReceipts = sales
    .filter((item) => item.status === 'Completed')
    .reduce((sum, item) => sum + Number(item.total || 0), 0)
  const supplierPayables = procurement
    .filter((item) => item.status === 'Completed')
    .reduce((sum, item) => sum + Number(item.total || 0), 0)

  return {
    entries,
    posted,
    pending,
    debit,
    credit,
    balanced: debit === credit,
    cashAndBanks: openingCash,
    receivables: salesReceipts,
    payables: supplierPayables,
    income: salesReceipts,
    expenses: supplierPayables,
    stockValue: inventory.stockValue,
    lowStockItems: inventory.lowStock,
  }
}

export function getTrialBalance(businessId, warehouses = []) {
  const summary = getAccountingSummary(businessId, warehouses)
  const totals = [
    { account: 'Cash and bank', debit: Math.max(summary.cashAndBanks, 0), credit: 0 },
    { account: 'Accounts receivable', debit: summary.receivables, credit: 0 },
    { account: 'Accounts payable', debit: 0, credit: summary.payables },
    { account: 'Sales revenue', debit: 0, credit: summary.income },
    { account: 'Opening equity', debit: 0, credit: 18500 },
    { account: 'Expenses', debit: summary.expenses, credit: 0 },
  ]
  return {
    totals,
    debit: totals.reduce((sum, item) => sum + item.debit, 0),
    credit: totals.reduce((sum, item) => sum + item.credit, 0),
  }
}
