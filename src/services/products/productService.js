import { coreDataService } from '../core/coreDataService.js'
import { inventoryService } from '../inventory/inventoryService.js'

function normalizeProduct(values) {
  if (values.purchasePrice === '' || values.purchasePrice == null) {
    throw new Error('Enter a purchase price.')
  }
  if (values.sellingPrice === '' || values.sellingPrice == null) {
    throw new Error('Enter a selling price.')
  }
  const product = {
    ...values,
    name: String(values.name || '').trim(),
    code: String(values.code || '').trim(),
    sku: String(values.sku || '').trim(),
    category: String(values.category || '').trim(),
    unit: String(values.unit || '').trim(),
    purchasePrice: Number(values.purchasePrice),
    sellingPrice: Number(values.sellingPrice),
    minimumStock: Number(values.minimumStock || 0),
  }

  if (!product.name || !product.code || !product.sku || !product.category || !product.unit) {
    throw new Error('Enter a product name, code, SKU, category, and unit.')
  }
  for (const [label, value] of [
    ['Purchase price', product.purchasePrice],
    ['Selling price', product.sellingPrice],
    ['Minimum stock', product.minimumStock],
  ]) {
    if (!Number.isFinite(value) || value < 0) {
      throw new Error(`${label} must be a valid non-negative number.`)
    }
  }
  return product
}

function ensureUnique(businessId, product, excludeId) {
  const products = coreDataService.list(businessId, 'products')
  const duplicateCode = products.find(
    (item) => item.id !== excludeId && item.code.toLowerCase() === product.code.toLowerCase(),
  )
  if (duplicateCode) throw new Error('A product with this code already exists.')
  const duplicateSku = products.find(
    (item) => item.id !== excludeId && item.sku.toLowerCase() === product.sku.toLowerCase(),
  )
  if (duplicateSku) throw new Error('A product with this SKU already exists.')
}

export const productService = {
  create(businessId, values, warehouses) {
    if (!businessId) throw new Error('Select a company first.')
    const product = normalizeProduct(values)
    ensureUnique(businessId, product)
    const created = coreDataService.create(businessId, 'products', {
      ...product,
      status: 'Active',
    })
    inventoryService.registerProduct(businessId, created, warehouses)
    return created
  },

  update(businessId, productId, values) {
    if (!businessId) throw new Error('Select a company first.')
    const existing = coreDataService.list(businessId, 'products').find((item) => item.id === productId)
    if (!existing) throw new Error('Product could not be found.')
    const product = normalizeProduct({ ...existing, ...values })
    ensureUnique(businessId, product, productId)
    const updated = coreDataService.update(businessId, 'products', productId, product)
    inventoryService.updateProduct(businessId, updated)
    return updated
  },

  setStatus(businessId, productId, status) {
    if (!['Active', 'Inactive'].includes(status)) {
      throw new Error('Choose a valid product status.')
    }
    if (
      status === 'Inactive' &&
      inventoryService
        .getSummary(businessId)
        .balances.some((balance) => balance.productId === productId && Number(balance.quantity) > 0)
    ) {
      throw new Error('Issue or transfer the remaining stock before archiving this product.')
    }
    const product = coreDataService.update(businessId, 'products', productId, { status })
    if (!product) throw new Error('Product could not be found.')
    inventoryService.updateProduct(businessId, product)
    return product
  },

  delete(businessId, productId) {
    const hasSales = coreDataService.list(businessId, 'sales').some(
      (sale) => sale.productId === productId,
    )
    const hasPurchaseOrders = coreDataService.list(businessId, 'procurement').some(
      (order) => order.productId === productId,
    )
    if (hasSales || hasPurchaseOrders) {
      throw new Error('This product appears in sales or procurement history. Archive it instead of deleting it.')
    }
    inventoryService.deleteProduct(businessId, productId)
    coreDataService.delete(businessId, 'products', productId)
  },
}
