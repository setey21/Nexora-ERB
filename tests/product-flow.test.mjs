import assert from 'node:assert/strict'

const storage = new Map()
globalThis.localStorage = {
  getItem: (key) => storage.get(key) ?? null,
  setItem: (key, value) => storage.set(key, String(value)),
  removeItem: (key) => storage.delete(key),
  clear: () => storage.clear(),
}

const [{ productService }, { inventoryService }, { coreDataService }, { companyService }] = await Promise.all([
  import('../src/services/products/productService.js'),
  import('../src/services/inventory/inventoryService.js'),
  import('../src/services/core/coreDataService.js'),
  import('../src/services/company/companyService.js'),
])

const company = await companyService.createCompany({
  name: 'Flow Test Company',
  businessType: 'Retail',
  branches: [],
  warehouses: [],
  enabledModules: ['dashboard', 'products', 'inventory'],
})
await companyService.updateCompany(company.id, { warehouses: [{ id: 'persisted-wh', name: 'Persisted' }] })
assert(
  (await companyService.listCompanies()).find((item) => item.id === company.id).warehouses[0].id === 'persisted-wh',
  'company and warehouse setup persists in browser storage',
)

const businessId = 'product-flow-test-company'
const warehouses = [
  { id: 'flow-warehouse-main', name: 'Main Warehouse' },
  { id: 'flow-warehouse-retail', name: 'Retail Warehouse' },
]
const product = productService.create(
  businessId,
  {
    name: 'Flow Check Item',
    code: 'FLOW-001',
    sku: 'FLOW001',
    category: 'Test',
    unit: 'Piece',
    purchasePrice: 8,
    sellingPrice: 12,
    minimumStock: 2,
  },
  warehouses,
)

let summary = inventoryService.getSummary(businessId)
assert.equal(summary.balances.length, 2, 'new products get a balance at every company warehouse')
assert(summary.balances.every((balance) => balance.quantity === 0), 'new product balances start at zero')
assert.throws(
  () => productService.create(businessId, { ...product }, warehouses),
  /code already exists/i,
  'duplicate product codes are rejected',
)
const legacyProduct = coreDataService.create(businessId, 'products', {
  name: 'Legacy Product',
  code: 'LEGACY-1',
  sku: 'LEGACY1',
  category: 'Test',
  unit: 'Piece',
  purchasePrice: 1,
  sellingPrice: 2,
  businessId: 'other-company',
})
assert.equal(legacyProduct.businessId, businessId, 'record input cannot override company ownership')
inventoryService.getSummary(businessId, warehouses)
assert.equal(
  inventoryService.getSummary(businessId).balances.filter((balance) => balance.productId === legacyProduct.id).length,
  2,
  'older catalog products receive balances when their company inventory is opened',
)

inventoryService.createOperation(businessId, {
  operationType: 'Goods Receiving',
  productId: product.id,
  warehouseId: warehouses[0].id,
  quantity: 5,
  reference: 'GR-FLOW-1',
})
inventoryService.createOperation(businessId, {
  operationType: 'Goods Receiving',
  productId: product.id,
  warehouseId: warehouses[1].id,
  quantity: 4,
  reference: 'GR-FLOW-2',
})
const purchaseOrder = coreDataService.create(businessId, 'procurement', {
  reference: 'PO-FLOW-1',
  supplier: 'Flow Test Supplier',
  productId: product.id,
  productName: product.name,
  warehouseId: warehouses[0].id,
  date: '2026-12-13',
  quantity: 3,
  receivedQuantity: 0,
  total: 24,
  status: 'Approved',
})
inventoryService.recordMovement(businessId, {
  type: 'Stock in',
  productId: product.id,
  warehouseId: warehouses[0].id,
  quantity: 3,
  reference: `GRN-${purchaseOrder.reference}`,
})
coreDataService.recordLinkedJournal(businessId, {
  reference: `GRN-${purchaseOrder.reference}`,
  description: 'Flow test goods receipt',
  amount: 24,
  sourceType: 'goods_receipt',
  sourceId: purchaseOrder.id,
})
coreDataService.update(businessId, 'procurement', purchaseOrder.id, {
  receivedQuantity: 3,
  status: 'Completed',
})

const sale = coreDataService.create(businessId, 'sales', {
  invoiceNumber: 'INV-FLOW-1',
  customer: 'Flow Test Customer',
  date: '2026-12-13',
  productId: product.id,
  productName: product.name,
  warehouseId: warehouses[0].id,
  quantity: 2,
  total: 24,
  status: 'Confirmed',
})
inventoryService.recordMovement(businessId, {
  type: 'Stock out',
  productId: product.id,
  warehouseId: warehouses[0].id,
  quantity: sale.quantity,
  reference: sale.invoiceNumber,
})
coreDataService.recordLinkedJournal(businessId, {
  reference: sale.invoiceNumber,
  description: 'Flow test sale',
  amount: sale.total,
  sourceType: 'sale',
  sourceId: sale.id,
})
coreDataService.update(businessId, 'sales', sale.id, { status: 'Completed' })
inventoryService.recordMovement(businessId, {
  type: 'Stock in',
  productId: product.id,
  warehouseId: warehouses[0].id,
  quantity: sale.quantity,
  reference: `RETURN-${sale.invoiceNumber}`,
})
coreDataService.reverseLinkedJournal(businessId, {
  reference: sale.invoiceNumber,
  description: 'Flow test sale return',
  amount: sale.total,
  sourceType: 'sale',
  sourceId: sale.id,
})
coreDataService.update(businessId, 'sales', sale.id, { status: 'Returned' })

inventoryService.createOperation(businessId, {
  operationType: 'Item Consumption',
  productId: product.id,
  warehouseId: warehouses[0].id,
  quantity: 1,
  reason: 'Flow test consumption',
})

inventoryService.createOperation(businessId, {
  operationType: 'Store Request',
  productId: product.id,
  warehouseId: warehouses[1].id,
  quantity: 3,
  requestedBy: 'Flow Test Requester',
  reference: 'REQ-FLOW-1',
})
const request = inventoryService.getOperations(businessId, 'Store Request')[0]
inventoryService.approveStoreRequest(businessId, request.id)
summary = inventoryService.getSummary(businessId)
assert.equal(
  summary.balances.find((balance) => balance.warehouseId === warehouses[1].id).quantity,
  4,
  'approval does not issue stock before the issue step',
)
inventoryService.issueStoreRequest(businessId, request.id)

inventoryService.createOperation(businessId, {
  operationType: 'Stock Adjustment',
  productId: product.id,
  warehouseId: warehouses[0].id,
  quantity: 2,
  adjustmentType: 'Increase',
})
inventoryService.createOperation(businessId, {
  operationType: 'Store Transfer',
  productId: product.id,
  warehouseId: warehouses[0].id,
  destinationWarehouseId: warehouses[1].id,
  destinationWarehouseName: warehouses[1].name,
  quantity: 2,
})
inventoryService.createOperation(businessId, {
  operationType: 'Store Return',
  productId: product.id,
  warehouseId: warehouses[1].id,
  quantity: 1,
})

const updated = productService.update(businessId, product.id, {
  ...product,
  sellingPrice: 15,
  minimumStock: 3,
})
assert.equal(updated.sellingPrice, 15, 'product edits update the catalog')
assert(
  inventoryService
    .getSummary(businessId)
    .balances.filter((balance) => balance.productId === product.id)
    .every((balance) => balance.sellingPrice === 15),
  'selling-price edits sync to each inventory balance',
)
assert.throws(
  () => productService.setStatus(businessId, product.id, 'Inactive'),
  /remaining stock/i,
  'products with stock cannot be archived',
)

inventoryService.createOperation(businessId, {
  operationType: 'Store Issue',
  productId: product.id,
  warehouseId: warehouses[0].id,
  quantity: 7,
})
inventoryService.createOperation(businessId, {
  operationType: 'Store Issue',
  productId: product.id,
  warehouseId: warehouses[1].id,
  quantity: 4,
})
productService.setStatus(businessId, product.id, 'Inactive')
assert.equal(
  coreDataService.list(businessId, 'products').find((item) => item.id === product.id).status,
  'Inactive',
  'products can be archived after stock is cleared',
)
assert.throws(
  () => productService.delete(businessId, product.id),
  /sales or procurement history|inventory history/i,
  'products with transaction history cannot be deleted',
)

console.log('Product lifecycle, procurement, sales, and all inventory operation flows passed.')
