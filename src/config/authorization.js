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
  'Approve',
  'Reject',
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
  if (!user) return false
  if (user.role === 'SUPER_ADMIN' || user.role === 'COMPANY_ADMIN') return true
  return (user.permissionCodes || []).includes(permissionCode)
}
