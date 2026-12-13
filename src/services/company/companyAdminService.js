import { mockUserService } from '../user/mockUserService'
import { coreDataService } from '../core/coreDataService'

const AUDIT_KEY = 'nexora.company-admin-audit.v1'
const NOTIFICATION_KEY = 'nexora.company-admin-notifications.v1'

function readList(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) || fallback
  } catch {
    return fallback
  }
}

function writeList(key, rows) {
  localStorage.setItem(key, JSON.stringify(rows))
  return rows
}

export function recordCompanyAudit(businessId, actor, action, recordType, recordId, changes = {}) {
  const rows = readList(AUDIT_KEY, [])
  const record = {
    id: `audit-${Date.now()}`,
    businessId,
    actor,
    action,
    recordType,
    recordId,
    changes,
    requestReference: `REQ-${Date.now().toString().slice(-8)}`,
    timestamp: new Date().toISOString(),
  }
  writeList(AUDIT_KEY, [record, ...rows])
  return record
}

export function getCompanyAudit(businessId) {
  return readList(AUDIT_KEY, []).filter((item) => item.businessId === businessId)
}

export function getCompanyNotifications(businessId) {
  const stored = readList(NOTIFICATION_KEY, [])
  const scoped = stored.filter((item) => item.businessId === businessId)
  const coreNotifications = coreDataService.list(businessId, 'notifications')
  const defaults = [
    ...coreNotifications.map((item) => ({
      id: item.id,
      businessId,
      title: item.title,
      message: item.message,
      category: 'Inventory',
      read: Boolean(item.read),
      createdAt: item.createdAt || new Date().toISOString(),
    })),
  ]
  return [...scoped, ...defaults].filter(
    (item, index, rows) => rows.findIndex((row) => row.id === item.id) === index,
  )
}

export function markCompanyNotificationRead(businessId, notificationId) {
  const rows = readList(NOTIFICATION_KEY, [])
  const next = rows.map((item) =>
    item.businessId === businessId && item.id === notificationId
      ? { ...item, read: true }
      : item,
  )
  writeList(NOTIFICATION_KEY, next)
}

export async function getCompanyAdminSummary(businessId, activeCompany) {
  const employees = await mockUserService.listEmployees(businessId)
  const departments = coreDataService.list(businessId, 'departments')
  const branches = activeCompany?.branches || []
  const warehouses = activeCompany?.warehouses || []
  const procurement = coreDataService.list(businessId, 'procurement')
  const sales = coreDataService.list(businessId, 'sales')
  const notifications = getCompanyNotifications(businessId)

  return {
    totalEmployees: employees.length,
    activeEmployees: employees.filter((item) => item.status === 'Active').length,
    departments: departments.length,
    branches: branches.length,
    warehouses: warehouses.length,
    salesRecords: sales.length,
    procurementRecords: procurement.length,
    pendingApprovals: procurement.filter((item) =>
      ['Submitted', 'Approved', 'Partially Received'].includes(item.status),
    ).length,
    unreadNotifications: notifications.filter((item) => !item.read).length,
  }
}
