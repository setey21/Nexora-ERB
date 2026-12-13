export const BUSINESS_FUNCTIONS = [
  'Sales',
  'Inventory',
  'Accounting',
  'Procurement',
  'Warehouse Management',
  'Product Management',
  'Customer Management',
  'Supplier Management',
  'Human Resources',
  'Reports and Analytics',
  'Cash Management',
  'Branch Management',
]

export const PERMISSION_ACTIONS = [
  'View',
  'Create',
  'Edit',
  'Delete',
  'Submit',
  'Approve',
  'Reject',
  'Post',
  'Reverse',
  'Export',
  'Print',
  'Manage',
]

export const FUNCTION_PERMISSION_TEMPLATES = {
  Sales: ['View', 'Create', 'Edit', 'Print'],
  Inventory: ['View', 'Create', 'Edit', 'Approve'],
  Accounting: ['View', 'Create', 'Approve', 'Export'],
  Procurement: ['View', 'Create', 'Approve', 'Export'],
  'Warehouse Management': ['View', 'Manage', 'Create', 'Edit'],
  'Product Management': ['View', 'Create', 'Edit', 'Delete'],
  'Customer Management': ['View', 'Create', 'Edit'],
  'Supplier Management': ['View', 'Create', 'Edit'],
  'Human Resources': ['View', 'Create', 'Edit', 'Manage'],
  'Reports and Analytics': ['View', 'Export', 'Print'],
  'Cash Management': ['View', 'Create', 'Approve', 'Reject'],
  'Branch Management': ['View', 'Create', 'Edit', 'Manage'],
}

export const PERMISSION_CODES = {
  dashboard: 'dashboard.view',
  inventory: 'inventory.view',
  inventoryLedger: 'inventory.ledger.view',
  inventoryMovements: 'inventory.movements.view',
  inventoryReceive: 'inventory.receive',
  inventoryIssue: 'inventory.issue',
  inventoryTransfer: 'inventory.transfer',
  inventoryAdjust: 'inventory.adjust',
  procurement: 'procurement.view',
  reportsInventory: 'reports.inventory.view',
}

export function hasPermission(user, permissionCode) {
  if (!user || typeof permissionCode !== 'string' || !permissionCode.trim()) return false
  if (user.role === 'SUPER_ADMIN' || user.role === 'COMPANY_ADMIN') return true
  return Array.isArray(user.permissionCodes) && user.permissionCodes.includes(permissionCode)
}

export function hasFunctionPermission(user, functionName, action = 'View') {
  if (!user || !functionName || !PERMISSION_ACTIONS.includes(action)) return false
  if (user.role === 'SUPER_ADMIN' || user.role === 'COMPANY_ADMIN') return true
  return (
    Array.isArray(user.functions) &&
    user.functions.includes(functionName) &&
    Array.isArray(user.permissions?.[functionName]) &&
    user.permissions[functionName].includes(action)
  )
}

export const COMPANY_PERMISSION_CODES = {
  dashboardView: 'dashboard.view',
  employeesView: 'employees.view',
  employeesCreate: 'employees.create',
  employeesEdit: 'employees.edit',
  employeesDeactivate: 'employees.deactivate',
  departmentsManage: 'departments.manage',
  branchesManage: 'branches.manage',
  warehousesManage: 'warehouses.manage',
  inventoryView: 'inventory.view',
  inventoryReceive: 'inventory.receive',
  inventoryIssue: 'inventory.issue',
  inventoryTransfer: 'inventory.transfer',
  inventoryAdjust: 'inventory.adjust',
  salesView: 'sales.view',
  salesCreate: 'sales.create',
  procurementView: 'procurement.view',
  reportsView: 'reports.view',
  settingsManage: 'settings.manage',
}
