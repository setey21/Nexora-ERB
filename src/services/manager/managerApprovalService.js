import { coreDataService } from '../core/coreDataService'
import { inventoryService } from '../../services/inventory/inventoryService'

const APPROVAL_KEY = 'nexora.manager-approvals.v1'

function readApprovals() {
  try {
    return JSON.parse(localStorage.getItem(APPROVAL_KEY)) || []
  } catch {
    return []
  }
}

function writeApprovals(rows) {
  localStorage.setItem(APPROVAL_KEY, JSON.stringify(rows))
  return rows
}

function recordDecision(businessId, decision) {
  const rows = readApprovals()
  writeApprovals([
    {
      id: `approval-${Date.now()}`,
      businessId,
      timestamp: new Date().toISOString(),
      ...decision,
    },
    ...rows,
  ])
}

export function getManagerApprovalData(businessId, user) {
  const inventoryOperations = inventoryService
    .getOperations(businessId)
    .filter((item) => item.status === 'Submitted')
  const procurement = coreDataService
    .list(businessId, 'procurement')
    .filter((item) => item.status === 'Submitted')
  const sales = coreDataService
    .list(businessId, 'sales')
    .filter((item) => item.status === 'Confirmed')

  const warehouseIds = new Set(user.warehouseIds || [])
  const scopedOperations =
    warehouseIds.size === 0
      ? inventoryOperations
      : inventoryOperations.filter(
          (item) => !item.warehouseId || warehouseIds.has(item.warehouseId),
        )

  return {
    inventory: scopedOperations.map((item) => ({
      id: item.id,
      businessId,
      sourceType: 'inventory',
      transactionType: item.operationType,
      reference: item.reference,
      date: item.date,
      quantity: Number(item.quantity || 0),
      amount: 0,
      scope: item.warehouseName || 'Assigned warehouse',
      requestedBy: item.requestedBy || 'Employee',
      status: item.status,
    })),
    procurement: procurement.map((item) => ({
      id: item.id,
      businessId,
      sourceType: 'procurement',
      transactionType: 'Purchase Order',
      reference: item.reference,
      date: item.date,
      quantity: Number(item.quantity || 0),
      amount: Number(item.total || 0),
      scope: item.warehouseName || 'Company',
      requestedBy: item.requestedBy || item.supplier || 'Procurement employee',
      status: item.status,
    })),
    sales: sales.map((item) => ({
      id: item.id,
      businessId,
      sourceType: 'sales',
      transactionType: 'Sales Order',
      reference: item.invoiceNumber,
      date: item.date,
      quantity: Number(item.quantity || 0),
      amount: Number(item.total || 0),
      scope: item.branchName || 'Company',
      requestedBy: item.requestedBy || item.customer || 'Sales employee',
      status: item.status,
    })),
  }
}

export function getPendingApprovalCount(businessId, user) {
  const data = getManagerApprovalData(businessId, user)
  return data.inventory.length + data.procurement.length + data.sales.length
}

export function getApprovalHistory(businessId) {
  return readApprovals().filter((item) => item.businessId === businessId)
}

export function approveManagerItem(businessId, user, item, comment = '') {
  if (!item) throw new Error('Approval record could not be found.')
  if (item.requestedBy === user.name) {
    throw new Error('Separation of duties prohibits approving your own transaction.')
  }
  if (Number(item.amount || 0) > Number(user.approvalLimit || 0)) {
    throw new Error('This transaction exceeds your approval limit.')
  }

  if (item.sourceType === 'inventory') {
    inventoryService.updateOperationStatus(businessId, item.id, 'Approved')
  } else if (item.sourceType === 'procurement') {
    coreDataService.update(businessId, 'procurement', item.id, { status: 'Approved' })
  } else if (item.sourceType === 'sales') {
    const sale = coreDataService
      .list(businessId, 'sales')
      .find((row) => row.id === item.id)
    if (!sale) throw new Error('Sales transaction could not be found.')
    inventoryService.recordMovement(businessId, {
      type: 'Stock out',
      productId: sale.productId,
      warehouseId: sale.warehouseId,
      quantity: sale.quantity,
      reference: sale.invoiceNumber,
    })
    coreDataService.recordLinkedJournal(businessId, {
      reference: sale.invoiceNumber,
      description: `Approved sales transaction for ${sale.customer}`,
      amount: sale.total,
      sourceType: 'sale',
      sourceId: sale.id,
    })
    coreDataService.update(businessId, 'sales', sale.id, { status: 'Completed' })
  }

  recordDecision(businessId, {
    actorId: user.id,
    actorName: user.name,
    actorRole: user.managerType || user.role,
    sourceType: item.sourceType,
    reference: item.reference,
    previousStatus: item.status,
    newStatus: 'Approved',
    comment,
  })
  return true
}

export function rejectManagerItem(businessId, user, item, comment = '') {
  if (!comment.trim()) throw new Error('A rejection reason is required.')
  if (item.sourceType === 'inventory') {
    inventoryService.updateOperationStatus(businessId, item.id, 'Rejected')
  } else if (item.sourceType === 'procurement') {
    coreDataService.update(businessId, 'procurement', item.id, { status: 'Rejected' })
  } else if (item.sourceType === 'sales') {
    coreDataService.update(businessId, 'sales', item.id, { status: 'Cancelled' })
  }
  recordDecision(businessId, {
    actorId: user.id,
    actorName: user.name,
    actorRole: user.managerType || user.role,
    sourceType: item.sourceType,
    reference: item.reference,
    previousStatus: item.status,
    newStatus: 'Rejected',
    comment,
  })
  return true
}
