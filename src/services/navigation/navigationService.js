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
    { to: '/app/customers', label: 'Customers', permission: 'View' },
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
    { to: '/app/users', label: 'Employees', permission: 'View' },
    { to: '/app/departments', label: 'Departments', permission: 'View' },
  ],
  'Product Management': [
    { to: '/app/products', label: 'Products', permission: 'View' },
  ],
  Procurement: [
    { to: '/app/procurement', label: 'Purchase orders', permission: 'View' },
  ],
  'Supplier Management': [
    { to: '/app/suppliers', label: 'Suppliers', permission: 'View' },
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

export function buildNavigation(user, activeCompany) {
  if (!user) return []
  if (user.role === 'SUPER_ADMIN') {
    return [
      { to: '/app/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { to: '/app/company', label: 'Companies', icon: Building2 },
    ]
  }
  if (user.role === 'COMPANY_ADMIN') {
    return [
      { to: '/app/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { to: '/app/company-profile', label: 'Company profile', icon: Building2 },
      ...(activeCompany?.enabledModules?.includes('employees')
        ? [{ to: '/app/users', label: 'Employees', icon: Users }]
        : []),
      { to: '/app/departments', label: 'Departments', icon: Users },
      { to: '/app/branches', label: 'Branches', icon: Building2 },
      { to: '/app/warehouses', label: 'Warehouses', icon: Warehouse },
      { to: '/app/notifications', label: 'Notifications', icon: BellRing },
      { to: '/app/audit', label: 'Audit trail', icon: ReceiptText },
      ...(activeCompany?.enabledModules?.includes('settings')
        ? [{ to: '/app/settings', label: 'Settings', icon: Settings }]
        : []),
    ]
  }

  const seen = new Set()
  const links = [{ to: '/app/dashboard', label: 'Dashboard', icon: LayoutDashboard }]
  for (const functionName of user.functions || []) {
    for (const item of NAVIGATION_BY_FUNCTION[functionName] || []) {
      if (
        seen.has(item.to) ||
        !activeCompany?.enabledModules?.includes(MODULE_BY_FUNCTION[functionName]) ||
        !(user.permissions?.[functionName] || []).includes(item.permission)
      ) {
        continue
      }
      seen.add(item.to)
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
  return links
}
