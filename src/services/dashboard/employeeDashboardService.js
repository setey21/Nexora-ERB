import { inventoryService } from '../inventory/inventoryService'
import { coreDataService } from '../core/coreDataService'
import { MOCK_EMPLOYEES } from '../user/mockUserService'

export function getEmployeeProfile(user, activeCompany) {
  if (!user) return null
  const employee = MOCK_EMPLOYEES.find(
    (item) =>
      item.email?.toLowerCase() === user.email?.toLowerCase() ||
      item.id === user.id,
  )
  const branch =
    activeCompany?.branches?.find(
      (item) => item.id === (employee?.branchId || user.branchId),
    ) || null
  const warehouses = (activeCompany?.warehouses || []).filter((item) =>
    (employee?.warehouseIds || user.warehouseIds || []).includes(item.id),
  )
  return {
    id: user.id,
    employeeId: employee?.employeeId || 'Not assigned',
    name: employee?.fullName || user.name,
    role:
      employee?.role ||
      (user.role === 'EMPLOYEE'
        ? 'Employee'
        : user.role === 'MANAGER'
          ? user.managerType || 'Manager'
          : user.role.replace('_', ' ')),
    email: employee?.email || user.email,
    phone: employee?.phone || 'Not assigned',
    department: employee?.department || 'Not assigned',
    employmentStatus: employee?.employmentStatus || 'Active',
    status: employee?.status || 'Active',
    branchId: employee?.branchId || user.branchId || null,
    branchName:
      branch?.name ||
      employee?.branchName ||
      user.branchName ||
      'No branch assigned',
    warehouseIds: employee?.warehouseIds || user.warehouseIds || [],
    warehouseNames:
      warehouses.length > 0
        ? warehouses.map((item) => item.name)
        : employee?.warehouseNames ||
          user.warehouseNames ||
          [],
    functions: employee?.functions || user.functions || [],
    permissions: employee?.permissions || user.permissions || {},
  }
}

export function getActiveBusiness(activeCompany) {
  if (!activeCompany) return null
  return {
    id: activeCompany.id,
    name: activeCompany.name,
    businessType: activeCompany.businessType,
  }
}

export function getEmployeePermissions(user) {
  return {
    functions: user?.functions || [],
    permissions: user?.permissions || {},
  }
}

export function getAuthorizedModules(user, activeCompany) {
  if (!user || !activeCompany) return []
  const enabled = new Set(activeCompany.enabledModules || [])
  const modules = []
  for (const functionName of user.functions || []) {
    if (functionName === 'Inventory' && enabled.has('inventory')) {
      modules.push('Dashboard', 'Stock Balance', 'Stock Ledger', 'Stock Movements')
      modules.push('Purchase Orders', 'Goods Receiving', 'Store Request')
      modules.push('Store Issue', 'Store Transfer', 'Store Return')
      modules.push('Stock Adjustment', 'Item Consumption', 'Reports')
    }
  }
  return [...new Set(modules)]
}

export function getDashboardSummary(user, activeCompany) {
  const summary = inventoryService.getSummary(activeCompany?.id, activeCompany?.warehouses || [])
  if (!user?.functions?.includes('Inventory')) {
    return {
      stockBalance: null,
      stockValue: null,
      lowStockItems: null,
      pendingStoreRequests: 0,
      pendingGoodsReceiving: 0,
      stockMovements: 0,
    }
  }

  const warehouseIds = new Set(user.warehouseIds || [])
  const scopedBalances =
    warehouseIds.size > 0
      ? summary.balances.filter((item) => warehouseIds.has(item.warehouseId))
      : summary.balances

  const stockBalance = scopedBalances.reduce(
    (total, item) => total + Number(item.quantity || 0),
    0,
  )
  const stockValue = scopedBalances.reduce(
    (total, item) =>
      total + Number(item.quantity || 0) * Number(item.sellingPrice || 0),
    0,
  )
  const lowStockItems = scopedBalances.filter(
    (item) => Number(item.quantity || 0) <= Number(item.minimum || 0),
  ).length
  const scopedMovements =
    warehouseIds.size > 0
      ? summary.movements.filter((item) => warehouseIds.has(item.warehouseId))
      : summary.movements
  const operations = inventoryService.getOperations(activeCompany?.id)
  const scopedOperations =
    warehouseIds.size > 0
      ? operations.filter(
          (item) => !item.warehouseId || warehouseIds.has(item.warehouseId),
        )
      : operations

  return {
    stockBalance,
    stockValue,
    lowStockItems,
    pendingStoreRequests: scopedOperations.filter(
      (item) =>
        item.operationType === 'Store Request' &&
        item.status === 'Submitted',
    ).length,
    pendingGoodsReceiving: coreDataService
      .list(activeCompany?.id, 'procurement')
      .filter(
        (item) =>
          ['Approved', 'Partially Received'].includes(item.status) &&
          (!item.warehouseId ||
            !warehouseIds.size ||
            warehouseIds.has(item.warehouseId)),
      ).length,
    stockMovements: scopedMovements.length,
  }
}

export function getRecentActivities(user, activeCompany) {
  if (!user?.functions?.includes('Inventory')) return []
  const summary = inventoryService.getSummary(activeCompany?.id, activeCompany?.warehouses || [])
  const warehouseIds = new Set(user.warehouseIds || [])
  return summary.movements
    .filter(
      (item) => !warehouseIds.size || warehouseIds.has(item.warehouseId),
    )
    .slice(0, 8)
    .map((item) => ({
      id: item.id,
      date: item.date,
      type: item.type,
      reference: item.reference,
      warehouseName: item.warehouseName,
      quantity: Number(item.quantity || 0),
      status: item.status,
      responsibleName: user.name,
    }))
}

export function getPendingTasks(user, activeCompany) {
  if (!user?.functions?.includes('Inventory')) return []
  const summary = getDashboardSummary(user, activeCompany)
  const tasks = []
  if (summary.pendingStoreRequests > 0) {
    tasks.push({
      id: 'task-store-requests',
      title: 'Review store requests',
      detail: `${summary.pendingStoreRequests} request(s) awaiting approval`,
      to: '/app/inventory/store-request',
    })
  }
  if (summary.pendingGoodsReceiving > 0) {
    tasks.push({
      id: 'task-goods-receiving',
      title: 'Receive approved goods',
      detail: `${summary.pendingGoodsReceiving} purchase order(s) ready`,
      to: '/app/inventory/goods-receiving',
    })
  }
  if (summary.lowStockItems > 0) {
    tasks.push({
      id: 'task-low-stock',
      title: 'Review low-stock items',
      detail: `${summary.lowStockItems} item(s) at or below minimum`,
      to: '/app/inventory',
    })
  }
  return tasks
}
