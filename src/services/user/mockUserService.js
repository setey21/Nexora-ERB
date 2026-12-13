import { FUNCTION_PERMISSION_TEMPLATES } from '../../config/authorization'

export const MOCK_EMPLOYEES = [
  {
    id: 'employee-ahmed',
    businessId: 'company-addis-tech',
    employeeId: 'EMP-001',
    fullName: 'Ahmed Yusuf',
    email: 'sales@addis-tech.demo',
    phone: '0912345678',
    department: 'Sales',
    role: 'Sales Employee',
    branchId: 'branch-aa',
    warehouseIds: [],
    functions: ['Sales', 'Customer Management'],
    permissions: {
      Sales: ['View', 'Create', 'Print'],
      'Customer Management': ['View', 'Create'],
    },
    status: 'Active',
  },
  {
    id: 'employee-sara',
    businessId: 'company-addis-tech',
    employeeId: 'EMP-002',
    fullName: 'Sara Alemu',
    email: 'inventory@addis-tech.demo',
    phone: '0912345679',
    department: 'Inventory',
    role: 'Storekeeper',
    branchId: 'branch-aa',
    warehouseIds: ['warehouse-main'],
    functions: ['Inventory', 'Warehouse Management'],
    permissions: {
      Inventory: ['View', 'Create', 'Edit'],
      'Warehouse Management': ['View'],
    },
    status: 'Active',
  },
  {
    id: 'employee-dawit',
    businessId: 'company-addis-tech',
    employeeId: 'EMP-003',
    fullName: 'Dawit Kebede',
    email: 'accounting@addis-tech.demo',
    phone: '0912345680',
    department: 'Accounting',
    role: 'Accountant',
    branchId: 'branch-aa',
    warehouseIds: [],
    functions: ['Accounting', 'Cash Management', 'Reports and Analytics'],
    permissions: {
      Accounting: ['View', 'Create', 'Approve', 'Export'],
      'Cash Management': ['View', 'Create'],
      'Reports and Analytics': ['View', 'Export'],
    },
    status: 'Active',
  },
]

export const mockUserService = {
  async listEmployees(businessId) {
    return MOCK_EMPLOYEES.filter((employee) => employee.businessId === businessId)
  },
  async createEmployee(values) {
    const employee = {
      id: `employee-${Date.now()}`,
      employeeId: values.employeeId,
      fullName: values.fullName,
      email: values.email,
      phone: values.phone,
      department: values.department,
      role: values.role,
      branchId: values.branchId,
      warehouseIds: values.warehouseIds || [],
      functions: values.functions || [],
      permissions: values.permissions || {},
      status: values.status || 'Active',
      businessId: values.businessId,
    }
    MOCK_EMPLOYEES.push(employee)
    return employee
  },
  async updateEmployee(employeeId, values) {
    const index = MOCK_EMPLOYEES.findIndex((employee) => employee.id === employeeId)
    if (index < 0) throw new Error('Employee could not be found.')
    MOCK_EMPLOYEES[index] = { ...MOCK_EMPLOYEES[index], ...values }
    return MOCK_EMPLOYEES[index]
  },
  getPermissionTemplate(functionName) {
    return FUNCTION_PERMISSION_TEMPLATES[functionName] || []
  },
}
