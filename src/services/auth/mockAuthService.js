export const MOCK_USERS = [
  {
    id: 'user-super-admin',
    username: 'SYSTEM ADMIN',
    email: 'superadmin@nexora.demo',
    password: 'Super123!',
    name: 'Nexora Super Admin',
    role: 'SUPER_ADMIN',
    companyId: null,
    preferredLanguage: 'en',
  },
  {
    id: 'user-company-admin',
    email: 'admin@addis-tech.demo',
    password: 'Admin123!',
    name: 'Mekdes Haile',
    role: 'COMPANY_ADMIN',
    companyId: 'company-addis-tech',
    preferredLanguage: 'am',
  },
  {
    id: 'user-manager',
    email: 'manager@addis-tech.demo',
    password: 'Manager123!',
    name: 'Samuel Tesfaye',
    role: 'MANAGER',
    companyId: 'company-addis-tech',
    preferredLanguage: 'ti',
    managerType: 'Inventory Manager',
    branchId: 'branch-aa',
    branchName: 'Main Branch',
    warehouseIds: ['warehouse-main'],
    warehouseNames: ['Main Warehouse'],
    approvalLimit: 500000,
    scope: 'Warehouse',
    functions: ['Sales', 'Inventory', 'Procurement', 'Reports and Analytics'],
    permissions: {
      Sales: ['View', 'Create', 'Edit', 'Approve'],
      Inventory: ['View', 'Create', 'Edit', 'Approve'],
      Procurement: ['View', 'Create', 'Approve'],
      'Reports and Analytics': ['View', 'Export', 'Print'],
    },
    permissionCodes: [
      'dashboard.view',
      'inventory.view',
      'inventory.request.create',
      'inventory.request.approve',
      'inventory.issue.approve',
      'inventory.transfer.approve',
      'inventory.adjustment.approve',
      'procurement.purchase_order.view',
      'procurement.purchase_order.approve',
      'reports.inventory.view',
      'reports.procurement.view',
    ],
  },
  {
    id: 'user-sales',
    email: 'sales@addis-tech.demo',
    password: 'Sales123!',
    name: 'Ahmed Yusuf',
    role: 'EMPLOYEE',
    companyId: 'company-addis-tech',
    preferredLanguage: 'om',
    functions: ['Sales', 'Customer Management'],
    branchId: 'branch-aa',
    branchName: 'Addis Ababa',
    warehouseIds: ['warehouse-main'],
    warehouseNames: ['Main Warehouse'],
    permissions: {
      Sales: ['View', 'Create', 'Print'],
      'Customer Management': ['View', 'Create'],
    },
    permissionCodes: [
      'dashboard.view',
      'sales.view',
      'sales.create',
      'sales.order.approve',
      'sales.return.view',
      'customers.view',
      'customers.create',
      'reports.sales.view',
    ],
  },
  {
    id: 'user-inventory',
    email: 'inventory@addis-tech.demo',
    password: 'Inventory123!',
    name: 'Sara Alemu',
    role: 'EMPLOYEE',
    companyId: 'company-addis-tech',
    preferredLanguage: 'am',
    functions: ['Inventory', 'Warehouse Management'],
    branchId: 'branch-aa',
    branchName: 'Main Branch',
    warehouseIds: ['warehouse-main'],
    warehouseNames: ['Main Warehouse'],
    permissions: {
      Inventory: ['View', 'Create', 'Edit'],
      'Warehouse Management': ['View'],
    },
    permissionCodes: [
      'dashboard.view',
      'inventory.view',
      'inventory.ledger.view',
      'inventory.movements.view',
      'inventory.receive',
      'inventory.issue',
      'inventory.transfer',
      'inventory.adjust',
      'procurement.view',
      'reports.inventory.view',
    ],
  },
  {
    id: 'user-accounting',
    email: 'accounting@addis-tech.demo',
    password: 'Accounting123!',
    name: 'Dawit Kebede',
    role: 'EMPLOYEE',
    companyId: 'company-addis-tech',
    preferredLanguage: 'ti',
    functions: ['Accounting', 'Cash Management', 'Reports and Analytics'],
    permissions: {
      Accounting: ['View', 'Create', 'Approve', 'Export'],
      'Cash Management': ['View', 'Create'],
      'Reports and Analytics': ['View', 'Export'],
    },
    permissionCodes: [
      'accounting.dashboard.view',
      'accounting.accounts.view',
      'accounting.journal.view',
      'accounting.journal.create',
      'accounting.journal.approve',
      'accounting.journal.post',
      'accounting.ledger.view',
      'accounting.receivables.view',
      'accounting.payables.view',
      'accounting.payments.create',
      'accounting.payments.approve',
      'accounting.expenses.create',
      'accounting.reconciliation.manage',
      'accounting.reports.view',
      'accounting.periods.close',
    ],
  },
]

const SESSION_KEY = 'nexora.mock.session'

export const authService = {
  async login(email, password) {
    const user = MOCK_USERS.find(
      (item) =>
        (item.email.toLowerCase() === email.trim().toLowerCase() ||
          item.username?.toLowerCase() === email.trim().toLowerCase()) &&
        item.password === password,
    )
    if (!user) throw new Error('The email and password do not match a demo account.')
    const sessionUser = { ...user }
    delete sessionUser.password
    localStorage.setItem(SESSION_KEY, JSON.stringify(sessionUser))
    return sessionUser
  },
  getSession() {
    try {
      return JSON.parse(localStorage.getItem(SESSION_KEY)) || null
    } catch {
      return null
    }
  },
  logout() {
    localStorage.removeItem(SESSION_KEY)
  },
}
