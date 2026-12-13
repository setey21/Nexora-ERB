export const MOCK_USERS = [
  {
    id: 'user-super-admin',
    username: 'SYSTEM ADMIN',
    email: 'superadmin@nexora.demo',
    password: 'Super123!',
    name: 'Nexora Super Admin',
    role: 'SUPER_ADMIN',
    companyId: null,
  },
  {
    id: 'user-company-admin',
    email: 'admin@addis-tech.demo',
    password: 'Admin123!',
    name: 'Mekdes Haile',
    role: 'COMPANY_ADMIN',
    companyId: 'company-addis-tech',
  },
  {
    id: 'user-manager',
    email: 'manager@addis-tech.demo',
    password: 'Manager123!',
    name: 'Samuel Tesfaye',
    role: 'MANAGER',
    companyId: 'company-addis-tech',
    functions: ['Sales', 'Inventory', 'Procurement', 'Reports and Analytics'],
    permissions: {
      Sales: ['View', 'Create', 'Edit', 'Approve'],
      Inventory: ['View', 'Create', 'Edit', 'Approve'],
      Procurement: ['View', 'Create', 'Approve'],
      'Reports and Analytics': ['View', 'Export', 'Print'],
    },
  },
  {
    id: 'user-sales',
    email: 'sales@addis-tech.demo',
    password: 'Sales123!',
    name: 'Ahmed Yusuf',
    role: 'EMPLOYEE',
    companyId: 'company-addis-tech',
    functions: ['Sales', 'Customer Management'],
    branchId: 'branch-aa',
    branchName: 'Addis Ababa',
    warehouseIds: ['warehouse-main'],
    warehouseNames: ['Main Warehouse'],
    permissions: {
      Sales: ['View', 'Create', 'Print'],
      'Customer Management': ['View', 'Create'],
    },
  },
  {
    id: 'user-inventory',
    email: 'inventory@addis-tech.demo',
    password: 'Inventory123!',
    name: 'Sara Alemu',
    role: 'EMPLOYEE',
    companyId: 'company-addis-tech',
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
    functions: ['Accounting', 'Cash Management', 'Reports and Analytics'],
    permissions: {
      Accounting: ['View', 'Create', 'Approve', 'Export'],
      'Cash Management': ['View', 'Create'],
      'Reports and Analytics': ['View', 'Export'],
    },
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
