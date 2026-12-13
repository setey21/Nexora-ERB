import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

const PATH_FUNCTIONS = [
  ['/app/sales', 'Sales'],
  ['/app/customers', 'Customer Management'],
  ['/app/inventory', 'Inventory'],
  ['/app/warehouses', 'Warehouse Management'],
  ['/app/accounting', 'Accounting'],
  ['/app/cash', 'Cash Management'],
  ['/app/reports', 'Reports and Analytics'],
  ['/app/products', 'Product Management'],
  ['/app/procurement', 'Procurement'],
  ['/app/suppliers', 'Supplier Management'],
  ['/app/branches', 'Branch Management'],
]
import { useCompany } from '../../context/CompanyContext'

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

export default function ProtectedRoute({ roles, functionName, moduleKey }) {
  const { user } = useAuth()
  const { activeCompany } = useCompany()
  const location = useLocation()

  if (!user) return <Navigate replace state={{ from: location.pathname }} to="/login" />
  if (roles && !roles.includes(user.role)) {
    return <Navigate replace to="/app/dashboard" />
  }
  if (user.role === 'EMPLOYEE') {
    const functionName = PATH_FUNCTIONS.find(([path]) =>
      location.pathname.startsWith(path),
    )?.[1]
    if (
      functionName &&
      (!user.functions?.includes(functionName) ||
        !user.permissions?.[functionName]?.includes(
          location.pathname.includes('/new') ? 'Create' : 'View',
        ))
    ) {
      return <Navigate replace to="/app/dashboard" />
    }
  }
  if (functionName || moduleKey) {
    const requiredModule = moduleKey || MODULE_BY_FUNCTION[functionName]
    const enabled = activeCompany?.enabledModules?.includes(requiredModule)
    const isCompanyAdmin = user.role === 'COMPANY_ADMIN'
    const isSuperAdmin = user.role === 'SUPER_ADMIN'
    const requiredAction = /\/new\/?$/.test(location.pathname) ? 'Create' : 'View'
    const assigned = user.functions?.includes(functionName)
    const permitted = (user.permissions?.[functionName] || []).includes(requiredAction)

    if (!enabled || (!isSuperAdmin && !isCompanyAdmin && !(assigned && permitted))) {
      return <Navigate replace to="/app/dashboard" />
    }
  }
  return <Outlet />
}
