const STORAGE_KEY = 'nexora.core-mock.v1'

const initialStore = {
  items: [],
  services: [],
  products: [
    { id: 'prod-1', businessId: 'company-addis-tech', code: 'EL-001', name: 'Laptop Pro 14', sku: 'LP14', category: 'Electronics', unit: 'Piece', purchasePrice: 42000, sellingPrice: 52000, stock: 34, status: 'Active' },
    { id: 'prod-2', businessId: 'company-addis-tech', code: 'EL-002', name: 'Wireless Mouse', sku: 'WM02', category: 'Accessories', unit: 'Piece', purchasePrice: 850, sellingPrice: 1400, stock: 120, status: 'Active' },
  ],
  customers: [
    { id: 'cust-1', businessId: 'company-addis-tech', code: 'CUST-001', name: 'Ahmed Trading', phone: '0911000001', balance: 18500, status: 'Active' },
  ],
  suppliers: [
    { id: 'supp-1', businessId: 'company-addis-tech', code: 'SUP-001', name: 'Global Electronics', phone: '0912000001', balance: 42000, status: 'Active' },
  ],
  inventory: [
    { id: 'stock-1', businessId: 'company-addis-tech', productId: 'prod-1', productName: 'Laptop Pro 14', warehouse: 'Main Warehouse', quantity: 34, minimum: 8, status: 'Available' },
    { id: 'stock-2', businessId: 'company-addis-tech', productId: 'prod-2', productName: 'Wireless Mouse', warehouse: 'Retail Store', quantity: 120, minimum: 20, status: 'Available' },
  ],
  sales: [
    { id: 'sale-1', businessId: 'company-addis-tech', invoiceNumber: 'INV-1001', customer: 'Ahmed Trading', date: '2026-12-13', total: 38450, status: 'Completed' },
  ],
  procurement: [
    { id: 'po-1', businessId: 'company-addis-tech', reference: 'PO-1001', supplier: 'Global Electronics', date: '2026-12-12', total: 42000, status: 'Approved' },
  ],
  accounting: [
    { id: 'txn-1', businessId: 'company-addis-tech', date: '2026-12-13', reference: 'INV-1001', description: 'Opening receivable', debit: 18500, credit: 18500, status: 'Posted' },
  ],
  branches: [],
  warehouses: [],
  notifications: [
    { id: 'note-1', businessId: 'company-addis-tech', title: 'Low stock review', message: 'Review products below reorder level.', read: false },
  ],
  departments: [],
  audit: [],
}

function createId(prefix) {
  return `${prefix}-${globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`}`
}

function readStore() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || structuredClone(initialStore)
  } catch {
    return structuredClone(initialStore)
  }
}

function writeStore(store) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(store))
  return store
}

export const coreDataService = {
  list(businessId, entity) {
    const store = readStore()
    return (store[entity] || []).filter((record) => record.businessId === businessId)
  },
  create(businessId, entity, values) {
    const store = readStore()
    if (
      entity === 'accounting' &&
      Number(values.debit || 0) !== Number(values.credit || 0)
    ) {
      throw new Error('A journal entry must have equal debit and credit totals.')
    }
    const record = {
      ...values,
      id: createId(entity),
      businessId,
      status: values.status || 'Active',
    }
    store[entity] = [record, ...(store[entity] || [])]
    writeStore(store)
    return record
  },
  update(businessId, entity, recordId, values) {
    const store = readStore()
    const existing = (store[entity] || []).find(
      (record) => record.businessId === businessId && record.id === recordId,
    )
    if (
      existing &&
      existing.status === 'Posted' &&
      !(entity === 'accounting' && values.status === 'Reversed')
    ) {
      throw new Error('Posted transactions cannot be overwritten. Create a reversal.')
    }
    store[entity] = (store[entity] || []).map((record) =>
      record.businessId === businessId && record.id === recordId
        ? { ...record, ...values, id: record.id, businessId: record.businessId }
        : record,
    )
    writeStore(store)
    return store[entity].find((record) => record.id === recordId) || null
  },
  delete(businessId, entity, recordId) {
    const store = readStore()
    const record = (store[entity] || []).find(
      (item) => item.businessId === businessId && item.id === recordId,
    )
    if (!record) throw new Error('Record could not be found.')
    if (record.status === 'Posted' || record.status === 'Completed') {
      throw new Error('Posted and completed records cannot be deleted.')
    }
    store[entity] = (store[entity] || []).filter(
      (item) => !(item.businessId === businessId && item.id === recordId),
    )
    writeStore(store)
  },
  reset(businessId) {
    const store = readStore()
    for (const entity of Object.keys(initialStore)) {
      store[entity] = [
        ...(store[entity] || []).filter((record) => record.businessId !== businessId),
        ...initialStore[entity].filter((record) => record.businessId === businessId),
      ]
    }
    writeStore(store)
  },
  recordLinkedJournal(businessId, values) {
    const store = readStore()
    const existing = (store.accounting || []).find(
      (item) =>
        item.businessId === businessId &&
        item.reference === values.reference &&
        item.sourceType === values.sourceType,
    )
    if (existing) return existing

    const amount = Number(values.amount || 0)
    if (!Number.isFinite(amount) || amount < 0) {
      throw new Error('The linked journal amount is invalid.')
    }
    const journal = {
      id: `accounting-${Date.now()}`,
      businessId,
      date: values.date || new Date().toISOString().slice(0, 10),
      reference: values.reference,
      description: values.description,
      debit: amount,
      credit: amount,
      status: values.status || 'Posted',
      sourceType: values.sourceType,
      sourceId: values.sourceId,
      reversalOf: values.reversalOf || null,
    }
    store.accounting = [journal, ...(store.accounting || [])]
    writeStore(store)
    return journal
  },
  reverseLinkedJournal(businessId, values) {
    return this.recordLinkedJournal(businessId, {
      ...values,
      reference: `REV-${values.reference}`,
      reversalOf: values.reference,
      status: 'Posted',
    })
  },
}
