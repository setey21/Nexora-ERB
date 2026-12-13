import { coreDataService } from '../core/coreDataService.js'

const STORE_KEY = 'nexora.inventory-flow.v1'

function createId(prefix) {
  return `${prefix}-${globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`}`
}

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
      status: 'Active',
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
      status: 'Active',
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

function syncCatalogProducts(businessId, products, warehouses) {
  if (!businessId || !products.length || !warehouses.length) return
  const store = readStore()
  store.balances ||= []
  let changed = false
  for (const product of products) {
    const existingProductBalance = store.balances.find(
      (item) => item.businessId === businessId && item.productId === product.id,
    )
    const minimumStock = Number(
      product.minimumStock ?? existingProductBalance?.minimum ?? 0,
    )
    for (const warehouse of warehouses) {
      let balance = store.balances.find(
        (item) =>
          item.businessId === businessId &&
          item.productId === product.id &&
          item.warehouseId === warehouse.id,
      )
      if (!balance) {
        balance = {
          id: `balance-${product.id}-${warehouse.id}`,
          businessId,
          productId: product.id,
          productName: product.name,
          sku: product.sku,
          warehouseId: warehouse.id,
          warehouseName: warehouse.name,
          quantity: 0,
          minimum: minimumStock,
          sellingPrice: Number(product.sellingPrice || 0),
          status: product.status || 'Active',
        }
        store.balances.push(balance)
        changed = true
        continue
      }
      const nextFields = {
        productName: product.name,
        sku: product.sku,
        minimum: minimumStock,
        sellingPrice: Number(product.sellingPrice || 0),
        status: product.status || 'Active',
        warehouseName: warehouse.name,
      }
      for (const [key, value] of Object.entries(nextFields)) {
        if (balance[key] !== value) {
          balance[key] = value
          changed = true
        }
      }
    }
  }
  if (changed) writeStore(store)
}

export const inventoryService = {
  registerProduct(businessId, product, warehouses = []) {
    const store = readStore()
    store.balances ||= []
    for (const warehouse of warehouses) {
      const exists = store.balances.some(
        (balance) =>
          balance.businessId === businessId &&
          balance.productId === product.id &&
          balance.warehouseId === warehouse.id,
      )
      if (!exists) {
        store.balances.push({
          id: `balance-${product.id}-${warehouse.id}`,
          businessId,
          productId: product.id,
          productName: product.name,
          sku: product.sku,
          warehouseId: warehouse.id,
          warehouseName: warehouse.name,
          quantity: 0,
          minimum: Number(product.minimumStock || 0),
          sellingPrice: Number(product.sellingPrice || 0),
          status: product.status || 'Active',
        })
      }
    }
    writeStore(store)
  },
  updateProduct(businessId, product) {
    const store = readStore()
    store.balances = (store.balances || []).map((balance) =>
      balance.businessId === businessId && balance.productId === product.id
        ? {
            ...balance,
            productName: product.name,
            sku: product.sku,
            sellingPrice: Number(product.sellingPrice || 0),
            minimum: Number(product.minimumStock ?? balance.minimum ?? 0),
            status: product.status || 'Active',
          }
        : balance,
    )
    writeStore(store)
  },
  deleteProduct(businessId, productId) {
    const store = readStore()
    const balances = (store.balances || []).filter(
      (balance) => balance.businessId === businessId && balance.productId === productId,
    )
    if (balances.some((balance) => Number(balance.quantity) !== 0)) {
      throw new Error('This product still has stock. Issue or transfer the remaining stock before deleting it.')
    }
    const hasHistory = [...(store.movements || []), ...(store.operations || [])].some(
      (item) => item.businessId === businessId && item.productId === productId,
    )
    if (hasHistory) {
      throw new Error('This product has inventory history. Archive it instead of deleting it.')
    }
    store.balances = (store.balances || []).filter(
      (balance) => !(balance.businessId === businessId && balance.productId === productId),
    )
    writeStore(store)
  },
  deleteWarehouse(businessId, warehouseId) {
    const store = readStore()
    const balances = (store.balances || []).filter(
      (balance) => balance.businessId === businessId && balance.warehouseId === warehouseId,
    )
    if (balances.some((balance) => Number(balance.quantity) !== 0)) {
      throw new Error('This warehouse still has stock. Transfer or issue the stock before deleting it.')
    }
    const hasInventoryHistory = [...(store.movements || []), ...(store.operations || [])].some(
      (item) => item.businessId === businessId &&
        (item.warehouseId === warehouseId || item.destinationWarehouseId === warehouseId),
    )
    const hasBusinessHistory = [
      ...coreDataService.list(businessId, 'sales'),
      ...coreDataService.list(businessId, 'procurement'),
    ].some((item) => item.warehouseId === warehouseId)
    if (hasInventoryHistory || hasBusinessHistory) {
      throw new Error('This warehouse has transaction history and cannot be deleted.')
    }
    store.balances = (store.balances || []).filter(
      (balance) => !(balance.businessId === businessId && balance.warehouseId === warehouseId),
    )
    writeStore(store)
  },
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
  issueStoreRequest(businessId, operationId) {
    const store = readStore()
    const operation = (store.operations || []).find(
      (item) => item.businessId === businessId && item.id === operationId,
    )
    if (!operation || operation.operationType !== 'Store Request') {
      throw new Error('Store request could not be found.')
    }
    if (operation.status !== 'Approved') {
      throw new Error('Approve this store request before issuing stock.')
    }
    const balance = (store.balances || []).find(
      (item) =>
        item.businessId === businessId &&
        item.productId === operation.productId &&
        item.warehouseId === operation.warehouseId,
    )
    if (!balance) throw new Error('The requested product is no longer available at this warehouse.')
    if (Number(operation.quantity) > Number(balance.quantity)) {
      throw new Error('Available stock is below the requested quantity.')
    }
    balance.quantity -= Number(operation.quantity)
    operation.status = 'Issued'
    store.movements = [
      {
        id: createId('movement'),
        businessId,
        date: new Date().toISOString(),
        type: 'Stock out',
        productId: balance.productId,
        productName: balance.productName,
        warehouseId: balance.warehouseId,
        warehouseName: balance.warehouseName,
        quantity: Number(operation.quantity),
        reference: operation.reference,
        status: 'Posted',
        operationType: 'Store Request',
      },
      ...(store.movements || []),
    ]
    writeStore(store)
    return operation
  },
  approveStoreRequest(businessId, operationId) {
    const store = readStore()
    const operation = (store.operations || []).find(
      (item) => item.businessId === businessId && item.id === operationId,
    )
    if (!operation || operation.operationType !== 'Store Request') {
      throw new Error('Store request could not be found.')
    }
    if (operation.status !== 'Submitted') throw new Error('This store request is not awaiting approval.')
    const balance = (store.balances || []).find(
      (item) =>
        item.businessId === businessId &&
        item.productId === operation.productId &&
        item.warehouseId === operation.warehouseId,
    )
    if (!balance) throw new Error('The requested product is no longer available at this warehouse.')
    if (Number(operation.quantity) > Number(balance.quantity)) {
      throw new Error('Available stock is below the requested quantity.')
    }
    operation.status = 'Approved'
    writeStore(store)
    return operation
  },
  createOperation(businessId, values) {
    const store = readStore()
    if (!store.operations) store.operations = []
    const supportedOperations = [
      'Goods Receiving',
      'Store Request',
      'Store Issue',
      'Store Transfer',
      'Store Return',
      'Stock Adjustment',
      'Item Consumption',
    ]
    if (!supportedOperations.includes(values.operationType)) {
      throw new Error('Choose a supported inventory operation.')
    }
    const quantity = Number(values.quantity || 0)
    if (!Number.isFinite(quantity) || quantity <= 0) {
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
      if (!values.requestedBy?.trim()) throw new Error('Enter who requested the stock.')
      if (!sourceBalance) {
        throw new Error('A stock balance does not exist for this product and warehouse.')
      }
      if (quantity > sourceBalance.quantity) {
        throw new Error('The request quantity exceeds available stock.')
      }
      movementStatus = 'Submitted'
    } else {
      if (!sourceBalance) {
        throw new Error('A stock balance does not exist for this product and warehouse.')
      }

      if (values.operationType === 'Goods Receiving') {
        sourceBalance.quantity += quantity
        store.movements = [
          {
            id: createId('movement'),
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
            id: createId('movement'),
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
            id: createId('movement'),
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
        if (!['Increase', 'Decrease'].includes(values.adjustmentType)) {
          throw new Error('Choose whether this adjustment increases or decreases stock.')
        }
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
            id: createId('movement'),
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
        if (!values.destinationWarehouseId) {
          throw new Error('Select a destination warehouse.')
        }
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
            id: createId('movement-out'),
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
            id: createId('movement-in'),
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
      id: createId('operation'),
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
  getSummary(businessId, warehouses = []) {
    syncCatalogProducts(
      businessId,
      coreDataService.list(businessId, 'products'),
      warehouses,
    )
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
    if (!['Stock out', 'Stock adjustment decrease', 'Stock adjustment increase', 'Stock in'].includes(values.type)) {
      throw new Error('Choose a supported stock movement type.')
    }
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
      id: createId('movement'),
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
