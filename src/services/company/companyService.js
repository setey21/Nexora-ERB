export const COMPANY_MOCK_DATA = [
  {
    id: 'company-addis-tech',
    name: 'Addis Tech Trading',
    shortName: 'AT',
    businessType: 'Electronics',
    status: 'Active',
    subscriptionStatus: 'Active',
    subscriptionPlan: 'Enterprise',
    subscriptionStart: '2026-01-01',
    subscriptionExpiry: '2026-12-31',
    registrationNumber: 'REG-AT-001',
    subscription: 'Enterprise',
    currency: 'ETB',
    branches: [
      { id: 'branch-aa', name: 'Addis Ababa' },
      { id: 'branch-gondar', name: 'Gondar' },
    ],
    warehouses: [
      { id: 'warehouse-main', name: 'Main Warehouse' },
      { id: 'warehouse-store', name: 'Retail Store' },
    ],
    enabledModules: ['dashboard', 'products', 'inventory', 'sales', 'procurement', 'customers', 'suppliers', 'accounting', 'employees', 'reports', 'settings'],
  },
  {
    id: 'company-habesha-fashion',
    name: 'Habesha Fashion',
    shortName: 'HF',
    businessType: 'Clothing and Fashion',
    status: 'Active',
    subscriptionStatus: 'Active',
    subscriptionPlan: 'Professional',
    subscriptionStart: '2026-02-01',
    subscriptionExpiry: '2027-01-31',
    registrationNumber: 'REG-HF-002',
    subscription: 'Professional',
    currency: 'ETB',
    branches: [{ id: 'branch-bole', name: 'Bole Branch' }],
    warehouses: [{ id: 'warehouse-fashion', name: 'Fashion Warehouse' }],
    enabledModules: ['dashboard', 'products', 'inventory', 'sales', 'customers', 'employees', 'reports', 'settings'],
  },
  {
    id: 'company-freshmart',
    name: 'FreshMart Supermarket',
    shortName: 'FM',
    businessType: 'Supermarket and Grocery',
    status: 'Suspended',
    subscriptionStatus: 'Expired',
    subscriptionPlan: 'Starter',
    subscriptionStart: '2025-09-01',
    subscriptionExpiry: '2026-08-31',
    registrationNumber: 'REG-FM-003',
    subscription: 'Starter',
    currency: 'ETB',
    branches: [{ id: 'branch-piazza', name: 'Piazza Branch' }],
    warehouses: [{ id: 'warehouse-fresh', name: 'FreshMart Warehouse' }],
    enabledModules: ['dashboard', 'products', 'inventory', 'sales', 'suppliers', 'employees', 'reports', 'settings'],
  },
]

// In-memory mock store mirrors a replaceable data adapter during frontend work.
let companies = COMPANY_MOCK_DATA.map((company) => ({
  ...company,
  branches: [...company.branches],
  warehouses: [...company.warehouses],
  enabledModules: [...company.enabledModules],
}))

export const companyService = {
  async listCompanies() {
    return companies.map((company) => ({ ...company }))
  },
  async getCompany(companyId) {
    return companies.find((company) => company.id === companyId) || null
  },
  async createCompany(company) {
    const created = {
      ...company,
      id: `company-${Date.now()}`,
      status: company.status || 'Active',
    }
    companies = [...companies, created]
    return created
  },
  async updateCompany(companyId, updates) {
    const company = companies.find((item) => item.id === companyId)
    if (!company) return null
    const updated = { ...company, ...updates }
    companies = companies.map((item) => item.id === companyId ? updated : item)
    return updated
  },
  async setCompanyStatus(companyId, status) {
    return this.updateCompany(companyId, { status })
  },
}
