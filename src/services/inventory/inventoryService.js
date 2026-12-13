const STORE_KEY = 'nexora.inventory-flow.v1'

const initialStore = {
  operations: [],
  balances: [
    {
      id: 'balance-laptop-main',
      businessId: 'company-addis-tech',
      productId: 'prod-1',
      productName: 'Laptop Pro 14',
      sku: 'LP14',
      warehouseId: 'warehouse-main',
      warehouseName: 'Main Warehouse',
      quantity: 34,
      minimum: 8,
      sellingPrice: 52000,
    },
    {
      id: 'balance-mouse-main',
      businessId: 'company-addis-tech',
      productId: 'prod-2',
      productName: 'Wireless Mouse',
      sku: 'WM02',
      warehouseId: 'warehouse-main',
      warehouseName: 'Main Warehouse',
      quantity: 120,
      minimum: 20,
      sellingPrice: 1400,
    },
  ],
  movements: [
    {
      id: 'movement-1042',
      businessId: 'company-addis-tech',
      date: '2026-12-13T09:00:00.000Z',
      type: 'Stock in',
      productId: 'prod-1',
      productName: 'Laptop Pro 14',
      warehouseId: 'warehouse-main',
      warehouseName: 'Main Warehouse',
      quantity: 120,
      reference: 'GRN-1042',
      status: 'Posted',
    },
  ],
}

function readStore() {
  try {
    return JSON.parse(localStorage.getItem(STORE_KEY)) || structuredClone(initialStore)
  } catch {
    return structuredClone(initialStore)
  }
}

function writeStore(store) {
  localStorage.setItem(STORE_KEY, JSON.stringify(store))
  return store
}

export const inventoryService = {
  getOperations(businessId, type) {
    const store = readStore()
    return (store.operations || []).filter(
      (item) =>
        item.businessId === businessId &&
        (!type || item.operationType === type),
    )
  },
  updateOperationStatus(businessId, operationId, status) {
    const store = readStore()
    const operation = (store.operations || []).find(
      (item) => item.businessId === businessId && item.id === operationId,
    )
    if (!operation) throw new Error('Operation record could not be found.')
    operation.status = status
    writeStore(store)
    return operation
  },
  createOperation(businessId, values) {
    const store = readStore()
    if (!store.operations) store.operations = []
    const quantity = Number(values.quantity || 0)
    if (values.operationType !== 'Store Request' && quantity <= 0) {
      throw new Error('Enter a quantity greater than zero.')
    }

    const sourceBalance = store.balances.find(
      (item) =>
        item.businessId === businessId &&
        item.productId === values.productId &&
        item.warehouseId === values.warehouseId,
    )

    let movementStatus = 'Draft'
    if (values.operationType === 'Store Request') {
      movementStatus = 'Submitted'
    } else {
      if (!sourceBalance) {
        throw new Error('A stock balance does not exist for this product and warehouse.')
      }

      if (values.operationType === 'Goods Receiving') {
        sourceBalance.quantity += quantity
        store.movements = [
          {
            id: `movement-${Date.now()}`,
            businessId,
            date: new Date().toISOString(),
            type: 'Stock in',
            productId: sourceBalance.productId,
            productName: sourceBalance.productName,
            warehouseId: sourceBalance.warehouseId,
            warehouseName: sourceBalance.warehouseName,
            quantity,
            reference: values.reference,
            status: 'Posted',
            operationType: values.operationType,
          },
          ...(store.movements || []),
        ]
      } else if (values.operationType === 'Store Issue' || values.operationType === 'Item Consumption') {
        if (quantity > sourceBalance.quantity) {
          throw new Error('The issue quantity exceeds available stock.')
        }
        sourceBalance.quantity -= quantity
        store.movements = [
          {
            id: `movement-${Date.now()}`,
            businessId,
            date: new Date().toISOString(),
            type: 'Stock out',
            productId: sourceBalance.productId,
            productName: sourceBalance.productName,
            warehouseId: sourceBalance.warehouseId,
            warehouseName: sourceBalance.warehouseName,
            quantity,
            reference: values.reference,
            status: 'Posted',
            operationType: values.operationType,
          },
          ...(store.movements || []),
        ]
      } else if (values.operationType === 'Store Return') {
        sourceBalance.quantity += quantity
        store.movements = [
          {
            id: `movement-${Date.now()}`,
            businessId,
            date: new Date().toISOString(),
            type: 'Stock in',
            productId: sourceBalance.productId,
            productName: sourceBalance.productName,
            warehouseId: sourceBalance.warehouseId,
            warehouseName: sourceBalance.warehouseName,
            quantity,
            reference: values.reference,
            status: 'Posted',
            operationType: values.operationType,
          },
          ...(store.movements || []),
        ]
      } else if (values.operationType === 'Stock Adjustment') {
        if (
          values.adjustmentType === 'Decrease' &&
          quantity > sourceBalance.quantity
        ) {
          throw new Error('The adjustment cannot exceed available stock.')
        }
        sourceBalance.quantity =
          values.adjustmentType === 'Decrease'
            ? sourceBalance.quantity - quantity
            : sourceBalance.quantity + quantity
        store.movements = [
          {
            id: `movement-${Date.now()}`,
            businessId,
            date: new Date().toISOString(),
            type:
              values.adjustmentType === 'Decrease'
                ? 'Stock adjustment decrease'
                : 'Stock adjustment increase',
            productId: sourceBalance.productId,
            productName: sourceBalance.productName,
            warehouseId: sourceBalance.warehouseId,
            warehouseName: sourceBalance.warehouseName,
            quantity,
            reference: values.reference,
            status: 'Posted',
            operationType: values.operationType,
          },
          ...(store.movements || []),
        ]
      } else if (values.operationType === 'Store Transfer') {
        if (values.destinationWarehouseId === values.warehouseId) {
          throw new Error('Source and destination warehouses must be different.')
        }
        if (quantity > sourceBalance.quantity) {
          throw new Error('The transfer quantity exceeds available source stock.')
        }
        sourceBalance.quantity -= quantity
        let destination = store.balances.find(
          (item) =>
            item.businessId === businessId &&
            item.productId === values.productId &&
            item.warehouseId === values.destinationWarehouseId,
        )
        if (!destination) {
          destination = {
            ...sourceBalance,
            id: `balance-${values.productId}-${values.destinationWarehouseId}`,
            warehouseId: values.destinationWarehouseId,
            warehouseName: values.destinationWarehouseName,
            quantity: 0,
          }
          store.balances.push(destination)
        }
        destination.quantity += quantity
        store.movements = [
          {
            id: `movement-${Date.now()}-out`,
            businessId,
            date: new Date().toISOString(),
            type: 'Stock out',
            productId: sourceBalance.productId,
            productName: sourceBalance.productName,
            warehouseId: sourceBalance.warehouseId,
            warehouseName: sourceBalance.warehouseName,
            quantity,
            reference: values.reference,
            status: 'Posted',
            operationType: 'Store Transfer',
          },
          {
            id: `movement-${Date.now()}-in`,
            businessId,
            date: new Date().toISOString(),
            type: 'Stock in',
            productId: destination.productId,
            productName: destination.productName,
            warehouseId: destination.warehouseId,
            warehouseName: destination.warehouseName,
            quantity,
            reference: values.reference,
            status: 'Posted',
            operationType: 'Store Transfer',
          },
          ...(store.movements || []),
        ]
      }
      movementStatus = 'Posted'
    }

    const operation = {
      id: `operation-${Date.now()}`,
      businessId,
      operationType: values.operationType,
      date: values.date || new Date().toISOString().slice(0, 10),
      reference:
        values.reference?.trim() ||
        `${values.operationType.replace(/\s+/g, '-').toUpperCase()}-${Date.now().toString().slice(-6)}`,
      productId: values.productId || '',
      productName: sourceBalance?.productName || values.productName || '',
      warehouseId: values.warehouseId || '',
      warehouseName: sourceBalance?.warehouseName || values.warehouseName || '',
      destinationWarehouseId: values.destinationWarehouseId || '',
      destinationWarehouseName: values.destinationWarehouseName || '',
      quantity,
      reason: values.reason || '',
      requestedBy: values.requestedBy || '',
      status: movementStatus,
    }
    store.operations.unshift(operation)
    writeStore(store)
    return operation
  },
  getSummary(businessId) {
    const store = readStore()
    const balances = store.balances.filter((item) => item.businessId === businessId)
    const movements = store.movements.filter((item) => item.businessId === businessId)
    return {
      balances,
      movements,
      stockUnits: balances.reduce((total, item) => total + Number(item.quantity), 0),
      stockValue: balances.reduce(
        (total, item) => total + Number(item.quantity) * Number(item.sellingPrice),
        0,
      ),
      lowStock: balances.filter((item) => item.quantity <= item.minimum).length,
    }
  },

  recordMovement(businessId, values) {
    const store = readStore()
    const balance = store.balances.find(
      (item) =>
        item.businessId === businessId &&
        item.productId === values.productId &&
        item.warehouseId === values.warehouseId,
    )
    if (!balance) throw new Error('A stock balance does not exist for this product and warehouse.')

    const quantity = Number(values.quantity)
    if (!Number.isFinite(quantity) || quantity <= 0) {
      throw new Error('Enter a quantity greater than zero.')
    }

    if (values.type === 'Stock out' || values.type === 'Stock adjustment decrease') {
      if (quantity > balance.quantity) {
        throw new Error('The movement cannot exceed the available stock.')
      }
      balance.quantity -= quantity
    } else if (values.type === 'Stock adjustment increase') {
      balance.quantity += quantity
    } else if (values.type === 'Stock in') {
      balance.quantity += quantity
    }

    const movement = {
      id: `movement-${Date.now()}`,
      businessId,
      date: new Date().toISOString(),
      type: values.type,
      productId: balance.productId,
      productName: balance.productName,
      warehouseId: balance.warehouseId,
      warehouseName: balance.warehouseName,
      quantity,
      reference: values.reference?.trim() || `MOV-${Date.now().toString().slice(-6)}`,
      status: 'Posted',
    }
    store.movements = [movement, ...store.movements]
    writeStore(store)
    return movement
  },
}
