import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  Warehouse,
  Calculator,
  Users,
  Building2,
  ReceiptText,
  ChartNoAxesCombined,
  Settings,
  BellRing,
  Activity,
  CreditCard,
  ShieldCheck,
  UserCircle,
} from 'lucide-react'

export const NAVIGATION_BY_FUNCTION = {
  Sales: [
    { to: '/app/sales/cash-sales', label: 'Cash Sales', permission: 'View', group: 'Sales' },
    { to: '/app/sales/credit-sales', label: 'Credit Sales', permission: 'View', group: 'Sales' },
    { to: '/app/sales/sales-adjustment', label: 'Sales Adjustment', permission: 'Edit', group: 'Sales' },
    { to: '/app/sales/sales-return', label: 'Sales Return', permission: 'View', group: 'Sales' },
  ],
  'Customer Management': [
    { to: '/app/customers', label: 'Customers', permission: 'View', group: 'Business Libraries', section: 'Business Entities' },
  ],
  Inventory: [
    { to: '/app/inventory', label: 'Stock balance', permission: 'View', group: 'Inventory' },
    { to: '/app/inventory/ledger', label: 'Stock ledger', permission: 'View', group: 'Inventory' },
    { to: '/app/inventory/movements', label: 'Stock movements', permission: 'View', group: 'Inventory' },
    { to: '/app/procurement', label: 'Purchase Order', permission: 'View', group: 'Inventory' },
    { to: '/app/inventory/goods-receiving', label: 'Goods Receiving', permission: 'View', group: 'Inventory' },
    { to: '/app/inventory/store-request', label: 'Store Request', permission: 'View', group: 'Inventory' },
    { to: '/app/inventory/store-issue', label: 'Store Issue', permission: 'View', group: 'Inventory' },
    { to: '/app/inventory/store-transfer', label: 'Store Transfer', permission: 'View', group: 'Inventory' },
    { to: '/app/inventory/store-return', label: 'Store Return', permission: 'View', group: 'Inventory' },
    { to: '/app/inventory/stock-adjustment', label: 'Stock Adjustment', permission: 'View', group: 'Inventory' },
    { to: '/app/inventory/item-consumption', label: 'Item Consumption', permission: 'View', group: 'Inventory' },
  ],
  'Warehouse Management': [
    { to: '/app/warehouses', label: 'Warehouses', permission: 'View' },
  ],
  Accounting: [
    { to: '/app/accounting', label: 'Transactions', permission: 'View' },
    { to: '/app/accounting/chart-of-accounts', label: 'Chart of Accounts', permission: 'View' },
    { to: '/app/accounting/journal-entries', label: 'Journal Entries', permission: 'View' },
    { to: '/app/accounting/general-ledger', label: 'General Ledger', permission: 'View' },
    { to: '/app/accounting/receivables', label: 'Accounts Receivable', permission: 'View' },
    { to: '/app/accounting/payables', label: 'Accounts Payable', permission: 'View' },
    { to: '/app/accounting/customer-receipts', label: 'Customer Receipts', permission: 'View' },
    { to: '/app/accounting/supplier-payments', label: 'Supplier Payments', permission: 'View' },
    { to: '/app/accounting/expenses', label: 'Expenses', permission: 'View' },
    { to: '/app/accounting/bank-accounts', label: 'Bank Accounts', permission: 'View' },
    { to: '/app/accounting/reconciliation', label: 'Bank Reconciliation', permission: 'View' },
    { to: '/app/accounting/tax', label: 'Tax Management', permission: 'View' },
    { to: '/app/accounting/trial-balance', label: 'Trial Balance', permission: 'View' },
    { to: '/app/accounting/profit-and-loss', label: 'Profit and Loss', permission: 'View' },
    { to: '/app/accounting/balance-sheet', label: 'Balance Sheet', permission: 'View' },
    { to: '/app/accounting/cash-flow', label: 'Cash Flow', permission: 'View' },
    { to: '/app/accounting/periods', label: 'Accounting Periods', permission: 'View' },
    { to: '/app/accounting/fiscal-year', label: 'Fiscal Year', permission: 'View' },
    { to: '/app/accounting/financial-audit', label: 'Financial Audit Trail', permission: 'View' },
    { to: '/app/accounting/payments', label: 'Payments', permission: 'View' },
    { to: '/app/accounting/receivables', label: 'Receivables', permission: 'View' },
    { to: '/app/accounting/payables', label: 'Payables', permission: 'View' },
  ],
  'Cash Management': [
    { to: '/app/cash', label: 'Cash management', permission: 'View' },
  ],
  'Reports and Analytics': [
    { to: '/app/reports', label: 'Reports', permission: 'View' },
  ],
  'Human Resources': [
    { to: '/app/users', label: 'Employees', permission: 'View', group: 'Business Libraries', section: 'Business Entities' },
    { to: '/app/departments', label: 'Departments', permission: 'View' },
  ],
  'Product Management': [
    { to: '/app/items', label: 'Item', permission: 'View', group: 'Business Libraries', section: 'Trade Elements' },
    { to: '/app/products', label: 'Product', permission: 'View', group: 'Business Libraries', section: 'Trade Elements' },
    { to: '/app/services', label: 'Service', permission: 'View', group: 'Business Libraries', section: 'Trade Elements' },
  ],
  Procurement: [
    { to: '/app/procurement', label: 'Purchase orders', permission: 'View' },
  ],
  'Supplier Management': [
    { to: '/app/suppliers', label: 'Suppliers', permission: 'View', group: 'Business Libraries', section: 'Business Entities' },
  ],
  'Branch Management': [
    { to: '/app/branches', label: 'Branches', permission: 'View' },
  ],
}

const MODULE_BY_FUNCTION = {
  Sales: 'sales',
  'Customer Management': 'customers',
  Inventory: 'inventory',
  'Warehouse Management': 'warehouses',
  Accounting: 'accounting',
  'Cash Management': 'cash',
  'Reports and Analytics': 'reports',
  'Product Management': 'products',
  Procurement: 'procurement',
  'Supplier Management': 'suppliers',
  'Branch Management': 'branches',
  'Human Resources': 'employees',
}

function orderNavigation(links) {
  const unique = new Map()
  for (const link of links) {
    const current = unique.get(link.to)
    const isPreferredPurchaseLink = link.to === '/app/procurement' && link.group === 'Inventory'
    const currentIsPreferredPurchaseLink = current?.to === '/app/procurement' && current.group === 'Inventory'
    if (!current || (isPreferredPurchaseLink && !currentIsPreferredPurchaseLink)) unique.set(link.to, link)
  }

  const rank = (link) => {
    if (link.to === '/app/dashboard') return 0
    if (link.group === 'Business Libraries') return 10
    if (link.group === 'Sales') return 20
    if (link.group === 'Inventory') return 30
    if (link.to === '/app/reports') return 80
    if (link.to === '/app/manager/approvals') return 90
    if (link.to === '/app/profile') return 100
    return 40
  }
  const sectionRank = (link) => link.section === 'Trade Elements' ? 0 : link.section === 'Business Entities' ? 1 : 0
  const libraryRank = { Item: 0, Product: 1, Service: 2, Employees: 0, Customers: 1, Suppliers: 2 }
  return [...unique.values()].sort((a, b) =>
    rank(a) - rank(b) || sectionRank(a) - sectionRank(b) ||
      (libraryRank[a.label] ?? 0) - (libraryRank[b.label] ?? 0),
  )
}

export function buildNavigation(user, activeCompany) {
  if (!user) return []
  if (user.role === 'SUPER_ADMIN') {
    return [
      { to: '/app/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { to: '/app/company', label: 'Companies', icon: Building2 },
      { to: '/app/platform/subscriptions', label: 'Subscriptions', icon: ReceiptText },
      { to: '/app/platform/plans', label: 'Subscription Plans', icon: CreditCard },
      { to: '/app/platform/users', label: 'Platform Users', icon: Users },
      { to: '/app/platform/roles', label: 'Roles and Permissions', icon: ShieldCheck },
      { to: '/app/platform/business-types', label: 'Business Types', icon: Building2 },
      { to: '/app/platform/audit', label: 'Audit Logs', icon: ReceiptText },
      { to: '/app/platform/health', label: 'System Health', icon: Activity },
      { to: '/app/platform/support', label: 'Customer Support', icon: BellRing },
      { to: '/app/platform/settings', label: 'Platform Settings', icon: Settings },
    ]
  }
  if (user.role === 'COMPANY_ADMIN') {
    const enabled = activeCompany?.enabledModules || []
    const libraryLinks = [
      ...(enabled.includes('products') ? [{ to: '/app/items', label: 'Item', permission: 'View', group: 'Business Libraries', section: 'Trade Elements', icon: Package }] : []),
      ...(enabled.includes('products') ? [{ to: '/app/products', label: 'Product', permission: 'View', group: 'Business Libraries', section: 'Trade Elements', icon: Package }] : []),
      ...(enabled.includes('products') ? [{ to: '/app/services', label: 'Service', permission: 'View', group: 'Business Libraries', section: 'Trade Elements', icon: ReceiptText }] : []),
      ...(enabled.includes('customers') ? [{ to: '/app/customers', label: 'Customers', permission: 'View', group: 'Business Libraries', section: 'Business Entities', icon: Users }] : []),
      ...(enabled.includes('suppliers') ? [{ to: '/app/suppliers', label: 'Suppliers', permission: 'View', group: 'Business Libraries', section: 'Business Entities', icon: Building2 }] : []),
      ...(enabled.includes('employees') ? [{ to: '/app/users', label: 'Employees', permission: 'View', group: 'Business Libraries', section: 'Business Entities', icon: Users }] : []),
    ]
    return orderNavigation([
      { to: '/app/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { to: '/app/company-profile', label: 'Company profile', icon: Building2 },
      ...libraryLinks,
      { to: '/app/departments', label: 'Departments', icon: Users },
      { to: '/app/branches', label: 'Branches', icon: Building2 },
      { to: '/app/warehouses', label: 'Warehouses', icon: Warehouse },
      { to: '/app/notifications', label: 'Notifications', icon: BellRing },
      { to: '/app/audit', label: 'Audit trail', icon: ReceiptText },
      ...(activeCompany?.enabledModules?.includes('settings')
        ? [{ to: '/app/settings', label: 'Settings', icon: Settings }]
        : []),
    ])
  }

  if (user.role === 'MANAGER') {
    const links = [{ to: '/app/dashboard', label: 'Dashboard', icon: LayoutDashboard }]
    for (const functionName of user.functions || []) {
      for (const item of NAVIGATION_BY_FUNCTION[functionName] || []) {
        if (
          !activeCompany?.enabledModules?.includes(MODULE_BY_FUNCTION[functionName]) ||
          !(user.permissions?.[functionName] || []).includes(item.permission)
        ) {
          continue
        }
        links.push({
          ...item,
          icon:
            functionName === 'Sales'
              ? ShoppingCart
              : functionName === 'Inventory'
                ? Package
                : functionName === 'Procurement'
                  ? ReceiptText
                  : functionName === 'Reports and Analytics'
                    ? ChartNoAxesCombined
                    : Package,
        })
      }
    }
    links.push({ to: '/app/manager/approvals', label: 'Approval Inbox', icon: ShieldCheck })
    links.push({ to: '/app/profile', label: 'My Profile', icon: UserCircle })
    return orderNavigation(links)
  }

  const links = [{ to: '/app/dashboard', label: 'Dashboard', icon: LayoutDashboard }]
  for (const functionName of user.functions || []) {
    for (const item of NAVIGATION_BY_FUNCTION[functionName] || []) {
      if (
        !activeCompany?.enabledModules?.includes(MODULE_BY_FUNCTION[functionName]) ||
        !(user.permissions?.[functionName] || []).includes(item.permission)
      ) {
        continue
      }
      const icon =
        functionName === 'Sales'
          ? ShoppingCart
          : functionName === 'Inventory'
            ? Package
            : functionName === 'Warehouse Management'
              ? Warehouse
              : functionName === 'Accounting'
                ? Calculator
                : functionName === 'Reports and Analytics'
                  ? ChartNoAxesCombined
                  : functionName === 'Procurement'
                    ? ReceiptText
                    : Package
      links.push({ ...item, icon })
    }
  }
  links.push({ to: '/app/profile', label: 'My Profile', icon: UserCircle })
  return orderNavigation(links)
}
