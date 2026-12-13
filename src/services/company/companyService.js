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

const COMPANY_STORE_KEY = 'nexora.companies.v1'

function cloneCompanies(records) {
  return records.map((company) => ({
    ...company,
    branches: [...(company.branches || [])],
    warehouses: [...(company.warehouses || [])],
    enabledModules: [...(company.enabledModules || [])],
  }))
}

function readCompanies() {
  try {
    const stored = JSON.parse(localStorage.getItem(COMPANY_STORE_KEY))
    return Array.isArray(stored) ? cloneCompanies(stored) : cloneCompanies(COMPANY_MOCK_DATA)
  } catch {
    return cloneCompanies(COMPANY_MOCK_DATA)
  }
}

function writeCompanies(records) {
  companies = records
  try {
    localStorage.setItem(COMPANY_STORE_KEY, JSON.stringify(records))
  } catch {
    // Keep the in-memory adapter usable when browser storage is unavailable.
  }
  return companies
}

let companies = readCompanies()

export const companyService = {
  async listCompanies() {
    return cloneCompanies(companies)
  },
  async getCompany(companyId) {
    const company = companies.find((item) => item.id === companyId)
    return company ? cloneCompanies([company])[0] : null
  },
  async createCompany(company) {
    const created = {
      ...company,
      id: `company-${globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`}`,
      status: company.status || 'Active',
    }
    writeCompanies([...companies, created])
    return created
  },
  async updateCompany(companyId, updates) {
    const company = companies.find((item) => item.id === companyId)
    if (!company) return null
    const updated = { ...company, ...updates }
    writeCompanies(companies.map((item) => item.id === companyId ? updated : item))
    return updated
  },
  async setCompanyStatus(companyId, status) {
    return this.updateCompany(companyId, { status })
  },
}
