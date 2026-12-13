import { Navigate, Route, Routes } from 'react-router-dom'
import './App.css'
import ProtectedRoute from './components/auth/ProtectedRoute'
import AppLayout from './layouts/AppLayout'
import DashboardPage from './pages/DashboardPage'
import LoginPage from './pages/LoginPage'
import CompaniesPage from './pages/CompaniesPage'
import CompanyProfilePage from './pages/CompanyProfilePage'
import EmployeesPage from './pages/EmployeesPage'
import CoreModulePage from './pages/CoreModulePage'
import SettingsPage from './pages/SettingsPage'
import StockBalancePage from './pages/inventory/StockBalancePage'
import StockLedgerPage from './pages/inventory/StockLedgerPage'
import StockMovementsPage from './pages/inventory/StockMovementsPage'
import SalesPage from './pages/SalesPage'
import ProcurementPage from './pages/ProcurementPage'
import AccountingPage from './pages/AccountingPage'
import ReportsPage from './pages/ReportsPage'
import EnterprisePage from './pages/EnterprisePage'
import InventoryOperationsPage from './pages/inventory/InventoryOperationsPage'
import BusinessOperationsPage from './pages/BusinessOperationsPage'
import MyProfilePage from './pages/MyProfilePage'
import PlatformManagementPage from './pages/platform/PlatformManagementPage'
import AccountingWorkspacePage from './pages/AccountingWorkspacePage'
import ManagerApprovalsPage from './pages/ManagerApprovalsPage'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate replace to="/login" />} />
      <Route path="/login" element={<LoginPage />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/app/dashboard" element={<DashboardPage />} />
          <Route path="/app/profile" element={<ProtectedRoute />}>
            <Route index element={<MyProfilePage />} />
          </Route>
          <Route path="/app/manager/approvals" element={<ProtectedRoute roles={['MANAGER', 'COMPANY_ADMIN', 'SUPER_ADMIN']} />}>
            <Route index element={<ManagerApprovalsPage />} />
          </Route>
          <Route path="/module/sales-return" element={<Navigate replace to="/app/sales/sales-return" />} />
          <Route path="/module/cash-sales" element={<Navigate replace to="/app/sales/cash-sales" />} />
          <Route path="/module/credit-sales" element={<Navigate replace to="/app/sales/credit-sales" />} />
          <Route path="/module/sales-adjustment" element={<Navigate replace to="/app/sales/sales-adjustment" />} />
          <Route path="/module/stock-adjustment" element={<Navigate replace to="/app/inventory/stock-adjustment" />} />
          <Route path="/module/store-issue" element={<Navigate replace to="/app/inventory/store-issue" />} />
          <Route path="/module/store-transfer" element={<Navigate replace to="/app/inventory/store-transfer" />} />
          <Route path="/module/store-return" element={<Navigate replace to="/app/inventory/store-return" />} />
          <Route
            path="/app/company"
            element={<ProtectedRoute roles={['SUPER_ADMIN']} />}
          >
            <Route index element={<CompaniesPage />} />
          </Route>
          <Route path="/app/platform/subscriptions" element={<ProtectedRoute roles={['SUPER_ADMIN']} />}><Route index element={<PlatformManagementPage />} /></Route>
          <Route path="/app/platform/plans" element={<ProtectedRoute roles={['SUPER_ADMIN']} />}><Route index element={<PlatformManagementPage />} /></Route>
          <Route path="/app/platform/users" element={<ProtectedRoute roles={['SUPER_ADMIN']} />}><Route index element={<PlatformManagementPage />} /></Route>
          <Route path="/app/platform/roles" element={<ProtectedRoute roles={['SUPER_ADMIN']} />}><Route index element={<PlatformManagementPage />} /></Route>
          <Route path="/app/platform/business-types" element={<ProtectedRoute roles={['SUPER_ADMIN']} />}><Route index element={<PlatformManagementPage />} /></Route>
          <Route path="/app/platform/audit" element={<ProtectedRoute roles={['SUPER_ADMIN']} />}><Route index element={<PlatformManagementPage />} /></Route>
          <Route path="/app/platform/health" element={<ProtectedRoute roles={['SUPER_ADMIN']} />}><Route index element={<PlatformManagementPage />} /></Route>
          <Route path="/app/platform/support" element={<ProtectedRoute roles={['SUPER_ADMIN']} />}><Route index element={<PlatformManagementPage />} /></Route>
          <Route path="/app/platform/settings" element={<ProtectedRoute roles={['SUPER_ADMIN']} />}><Route index element={<PlatformManagementPage />} /></Route>
          <Route
            path="/app/company-profile"
            element={<ProtectedRoute roles={['COMPANY_ADMIN']} />}
          >
            <Route index element={<CompanyProfilePage />} />
          </Route>
          <Route path="/app/users" element={<ProtectedRoute functionName="Human Resources" />}>
            <Route index element={<EmployeesPage />} />
          </Route>
          <Route path="/app/sales/new" element={<ProtectedRoute functionName="Sales" />}>
            <Route index element={<SalesPage />} />
          </Route>
          <Route path="/app/sales/cash-sales" element={<ProtectedRoute functionName="Sales" />}>
            <Route index element={<BusinessOperationsPage />} />
          </Route>
          <Route path="/app/sales/credit-sales" element={<ProtectedRoute functionName="Sales" />}>
            <Route index element={<BusinessOperationsPage />} />
          </Route>
          <Route path="/app/sales/sales-adjustment" element={<ProtectedRoute functionName="Sales" />}>
            <Route index element={<BusinessOperationsPage />} />
          </Route>
          <Route path="/app/sales/sales-return" element={<ProtectedRoute functionName="Sales" />}>
            <Route index element={<BusinessOperationsPage />} />
          </Route>
          <Route path="/app/sales" element={<ProtectedRoute functionName="Sales" />}>
            <Route index element={<SalesPage />} />
            <Route path="*" element={<SalesPage />} />
          </Route>
          <Route path="/app/customers" element={<ProtectedRoute functionName="Customer Management" />}>
            <Route index element={<CoreModulePage />} />
            <Route path="*" element={<CoreModulePage />} />
          </Route>
          <Route path="/app/inventory" element={<ProtectedRoute functionName="Inventory" />}>
            <Route index element={<StockBalancePage />} />
          </Route>
          <Route path="/app/inventory/ledger" element={<ProtectedRoute functionName="Inventory" />}>
            <Route index element={<StockLedgerPage />} />
          </Route>
          <Route path="/app/inventory/movements" element={<ProtectedRoute functionName="Inventory" />}>
            <Route index element={<StockMovementsPage />} />
          </Route>
          <Route path="/app/inventory/goods-receiving" element={<ProtectedRoute functionName="Inventory" />}>
            <Route index element={<InventoryOperationsPage />} />
          </Route>
          <Route path="/app/inventory/store-request" element={<ProtectedRoute functionName="Inventory" />}>
            <Route index element={<InventoryOperationsPage />} />
          </Route>
          <Route path="/app/inventory/store-issue" element={<ProtectedRoute functionName="Inventory" />}>
            <Route index element={<InventoryOperationsPage />} />
          </Route>
          <Route path="/app/inventory/store-transfer" element={<ProtectedRoute functionName="Inventory" />}>
            <Route index element={<InventoryOperationsPage />} />
          </Route>
          <Route path="/app/inventory/store-return" element={<ProtectedRoute functionName="Inventory" />}>
            <Route index element={<InventoryOperationsPage />} />
          </Route>
          <Route path="/app/inventory/stock-adjustment" element={<ProtectedRoute functionName="Inventory" />}>
            <Route index element={<InventoryOperationsPage />} />
          </Route>
          <Route path="/app/inventory/item-consumption" element={<ProtectedRoute functionName="Inventory" />}>
            <Route index element={<InventoryOperationsPage />} />
          </Route>
          <Route path="/app/accounting/chart-of-accounts" element={<ProtectedRoute functionName="Accounting" />}>
            <Route index element={<AccountingWorkspacePage />} />
          </Route>
          <Route path="/app/accounting/journal-entries" element={<ProtectedRoute functionName="Accounting" />}>
            <Route index element={<AccountingPage />} />
          </Route>
          <Route path="/app/accounting/general-ledger" element={<ProtectedRoute functionName="Accounting" />}>
            <Route index element={<AccountingWorkspacePage />} />
          </Route>
          <Route path="/app/accounting/receivables" element={<ProtectedRoute functionName="Accounting" />}>
            <Route index element={<AccountingWorkspacePage />} />
          </Route>
          <Route path="/app/accounting/payables" element={<ProtectedRoute functionName="Accounting" />}>
            <Route index element={<AccountingWorkspacePage />} />
          </Route>
          <Route path="/app/accounting/customer-receipts" element={<ProtectedRoute functionName="Accounting" />}>
            <Route index element={<AccountingWorkspacePage />} />
          </Route>
          <Route path="/app/accounting/supplier-payments" element={<ProtectedRoute functionName="Accounting" />}>
            <Route index element={<AccountingWorkspacePage />} />
          </Route>
          <Route path="/app/accounting/expenses" element={<ProtectedRoute functionName="Accounting" />}>
            <Route index element={<AccountingWorkspacePage />} />
          </Route>
          <Route path="/app/accounting/bank-accounts" element={<ProtectedRoute functionName="Accounting" />}>
            <Route index element={<AccountingWorkspacePage />} />
          </Route>
          <Route path="/app/accounting/reconciliation" element={<ProtectedRoute functionName="Accounting" />}>
            <Route index element={<AccountingWorkspacePage />} />
          </Route>
          <Route path="/app/accounting/tax" element={<ProtectedRoute functionName="Accounting" />}>
            <Route index element={<AccountingWorkspacePage />} />
          </Route>
          <Route path="/app/accounting/trial-balance" element={<ProtectedRoute functionName="Accounting" />}>
            <Route index element={<AccountingWorkspacePage />} />
          </Route>
          <Route path="/app/accounting/profit-and-loss" element={<ProtectedRoute functionName="Accounting" />}>
            <Route index element={<AccountingWorkspacePage />} />
          </Route>
          <Route path="/app/accounting/balance-sheet" element={<ProtectedRoute functionName="Accounting" />}>
            <Route index element={<AccountingWorkspacePage />} />
          </Route>
          <Route path="/app/accounting/cash-flow" element={<ProtectedRoute functionName="Accounting" />}>
            <Route index element={<AccountingWorkspacePage />} />
          </Route>
          <Route path="/app/accounting/periods" element={<ProtectedRoute functionName="Accounting" />}>
            <Route index element={<AccountingWorkspacePage />} />
          </Route>
          <Route path="/app/accounting/fiscal-year" element={<ProtectedRoute functionName="Accounting" />}>
            <Route index element={<AccountingWorkspacePage />} />
          </Route>
          <Route path="/app/accounting/financial-audit" element={<ProtectedRoute functionName="Accounting" />}>
            <Route index element={<AccountingWorkspacePage />} />
          </Route>
          <Route path="/app/accounting/payments" element={<ProtectedRoute functionName="Accounting" />}>
            <Route index element={<AccountingWorkspacePage />} />
          </Route>
          <Route path="/app/accounting" element={<ProtectedRoute functionName="Accounting" />}>
            <Route index element={<AccountingPage />} />
            <Route path="*" element={<AccountingPage />} />
          </Route>
          <Route path="/app/cash" element={<ProtectedRoute functionName="Cash Management" />}>
            <Route index element={<CoreModulePage />} />
            <Route path="*" element={<CoreModulePage />} />
          </Route>
          <Route path="/app/reports" element={<ProtectedRoute functionName="Reports and Analytics" />}>
            <Route index element={<ReportsPage />} />
            <Route path="*" element={<ReportsPage />} />
          </Route>
          <Route path="/app/products" element={<ProtectedRoute functionName="Product Management" />}>
            <Route index element={<CoreModulePage />} />
            <Route path="*" element={<CoreModulePage />} />
          </Route>
          <Route path="/app/items" element={<ProtectedRoute functionName="Product Management" />}>
            <Route index element={<CoreModulePage />} />
          </Route>
          <Route path="/app/services" element={<ProtectedRoute functionName="Product Management" />}>
            <Route index element={<CoreModulePage />} />
          </Route>
          <Route path="/app/procurement" element={<ProtectedRoute functionName="Procurement" />}>
            <Route index element={<ProcurementPage />} />
            <Route path="*" element={<ProcurementPage />} />
          </Route>
          <Route path="/app/suppliers" element={<ProtectedRoute functionName="Supplier Management" />}>
            <Route index element={<CoreModulePage />} />
            <Route path="*" element={<CoreModulePage />} />
          </Route>
          <Route path="/app/branches" element={<ProtectedRoute functionName="Branch Management" />}>
            <Route index element={<EnterprisePage />} />
            <Route path="*" element={<EnterprisePage />} />
          </Route>
          <Route path="/app/warehouses" element={<ProtectedRoute functionName="Warehouse Management" />}>
            <Route index element={<EnterprisePage />} />
            <Route path="*" element={<EnterprisePage />} />
          </Route>
          <Route path="/app/departments" element={<ProtectedRoute />}>
            <Route index element={<EnterprisePage />} />
            <Route path="*" element={<EnterprisePage />} />
          </Route>
          <Route path="/app/notifications" element={<ProtectedRoute />}>
            <Route index element={<EnterprisePage />} />
          </Route>
          <Route path="/app/audit" element={<ProtectedRoute roles={['SUPER_ADMIN', 'COMPANY_ADMIN']} />}>
            <Route index element={<EnterprisePage />} />
          </Route>
          <Route path="/app/settings" element={<ProtectedRoute roles={['COMPANY_ADMIN']} moduleKey="settings" />}>
            <Route index element={<SettingsPage />} />
          </Route>
        </Route>
      </Route>
      <Route path="*" element={<Navigate replace to="/login" />} />
    </Routes>
  )
}

export default App
