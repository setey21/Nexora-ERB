/**
 * Future API contract placeholders for replacing the mock adapters.
 * Keep these shapes unchanged when backend endpoints are introduced.
 *
 * @typedef {Object} ApiEntity
 * @property {string} id
 * @property {string} businessId
 * @property {string} status
 * @property {string} createdAt
 * @property {string} updatedAt
 */

/**
 * @typedef {ApiEntity & {
 *   name: string,
 *   code: string,
 *   category?: string,
 *   sku?: string,
 *   unit?: string,
 *   purchasePrice?: number,
 *   sellingPrice?: number
 * }} ProductContract
 */

/**
 * @typedef {ApiEntity & {
 *   invoiceNumber: string,
 *   customer: string,
 *   date: string,
 *   productId: string,
 *   quantity: number,
 *   total: number
 * }} SaleContract
 */

/**
 * @typedef {ApiEntity & {
 *   reference: string,
 *   supplier: string,
 *   date: string,
 *   productId: string,
 *   quantity: number,
 *   receivedQuantity: number,
 *   total: number
 * }} PurchaseOrderContract
 */

/**
 * @typedef {ApiEntity & {
 *   date: string,
 *   reference: string,
 *   description: string,
 *   debit: number,
 *   credit: number
 * }} AccountingContract
 */

export const authServiceContract = {
  login: '/auth/login',
  logout: '/auth/logout',
  session: '/auth/session',
}

export const companyServiceContract = {
  list: '/companies',
  get: '/companies/:companyId',
  create: '/companies',
  update: '/companies/:companyId',
}

export const inventoryServiceContract = {
  balances: '/companies/:companyId/inventory/balances',
  movements: '/companies/:companyId/inventory/movements',
  recordMovement: '/companies/:companyId/inventory/movements',
}

export const salesServiceContract = {
  list: '/companies/:companyId/sales',
  create: '/companies/:companyId/sales',
  update: '/companies/:companyId/sales/:saleId',
  returnSale: '/companies/:companyId/sales/:saleId/return',
}

export const accountingServiceContract = {
  entries: '/companies/:companyId/accounting/journal-entries',
  approve: '/companies/:companyId/accounting/journal-entries/:entryId/approve',
  post: '/companies/:companyId/accounting/journal-entries/:entryId/post',
  reverse: '/companies/:companyId/accounting/journal-entries/:entryId/reverse',
}
