const STORAGE_KEY = 'nexora.platform-admin.v1'

const initialState = {
  plans: [
    { id: 'plan-starter', name: 'Starter', price: 499, currency: 'ETB', period: 'Monthly', maxUsers: 5, maxBranches: 1, maxWarehouses: 2, status: 'Active' },
    { id: 'plan-professional', name: 'Professional', price: 1499, currency: 'ETB', period: 'Monthly', maxUsers: 25, maxBranches: 5, maxWarehouses: 10, status: 'Active' },
    { id: 'plan-enterprise', name: 'Enterprise', price: 4999, currency: 'ETB', period: 'Monthly', maxUsers: 250, maxBranches: 50, maxWarehouses: 100, status: 'Active' },
  ],
  businessTypes: [
    { id: 'bt-electronics', name: 'Electronics', status: 'Active', modules: ['Inventory', 'Sales', 'Procurement', 'Accounting'] },
    { id: 'bt-clothing', name: 'Clothing and Fashion', status: 'Active', modules: ['Inventory', 'Sales', 'Accounting'] },
    { id: 'bt-supermarket', name: 'Supermarket and Grocery', status: 'Active', modules: ['Inventory', 'Sales', 'Procurement'] },
    { id: 'bt-pharmacy', name: 'Pharmacy', status: 'Active', modules: ['Inventory', 'Sales', 'Accounting'] },
    { id: 'bt-construction', name: 'Construction Materials', status: 'Active', modules: ['Inventory', 'Sales', 'Procurement'] },
  ],
  users: [
    { id: 'platform-user-1', name: 'Nexora Super Admin', email: 'superadmin@nexora.demo', role: 'Super Admin', status: 'Active', lastLogin: '2026-12-13T14:00:00.000Z' },
    { id: 'platform-user-2', name: 'Mekdes Haile', email: 'admin@addis-tech.demo', role: 'Company Admin', companyName: 'Addis Tech Trading', status: 'Active', lastLogin: '2026-12-13T13:20:00.000Z' },
    { id: 'platform-user-3', name: 'Sara Alemu', email: 'inventory@addis-tech.demo', role: 'Employee', companyName: 'Addis Tech Trading', status: 'Active', lastLogin: '2026-12-13T12:45:00.000Z' },
  ],
  audit: [
    { id: 'audit-1', date: '2026-12-13T14:00:00.000Z', actor: 'Nexora Super Admin', action: 'Suspended company', target: 'FreshMart Supermarket', result: 'Success' },
    { id: 'audit-2', date: '2026-12-13T13:20:00.000Z', actor: 'Nexora Super Admin', action: 'Updated subscription', target: 'Addis Tech Trading', result: 'Success' },
  ],
  support: [
    { id: 'ticket-1', companyName: 'Addis Tech Trading', subject: 'Purchase receipt question', priority: 'Normal', status: 'Open', createdAt: '2026-12-13T10:30:00.000Z' },
    { id: 'ticket-2', companyName: 'Habesha Fashion', subject: 'Employee permission review', priority: 'High', status: 'In review', createdAt: '2026-12-12T16:10:00.000Z' },
  ],
  settings: {
    platformName: 'NEXORA ERP',
    supportEmail: 'support@nexora.demo',
    defaultCurrency: 'ETB',
    maintenanceMode: false,
  },
}

function readState() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || structuredClone(initialState)
  } catch {
    return structuredClone(initialState)
  }
}

function writeState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  return state
}

export function addPlatformAudit(state, action, target, actor = 'Nexora Super Admin') {
  state.audit = [
    {
      id: `audit-${Date.now()}`,
      date: new Date().toISOString(),
      actor,
      action,
      target,
      result: 'Success',
    },
    ...state.audit,
  ]
  return state
}

export const platformAdminService = {
  getState() {
    return readState()
  },
  updateSettings(values) {
    const state = readState()
    state.settings = { ...state.settings, ...values }
    addPlatformAudit(state, 'Updated platform settings', 'Platform settings')
    return writeState(state)
  },
  updatePlan(planId, values) {
    const state = readState()
    state.plans = state.plans.map((plan) =>
      plan.id === planId ? { ...plan, ...values } : plan,
    )
    const plan = state.plans.find((item) => item.id === planId)
    addPlatformAudit(state, 'Updated subscription plan', plan?.name || planId)
    writeState(state)
    return plan
  },
  createBusinessType(values) {
    const state = readState()
    const record = {
      id: `bt-${Date.now()}`,
      status: 'Active',
      modules: [],
      ...values,
    }
    state.businessTypes = [record, ...state.businessTypes]
    addPlatformAudit(state, 'Created business type', record.name)
    writeState(state)
    return record
  },
  setUserStatus(userId, status) {
    const state = readState()
    state.users = state.users.map((user) =>
      user.id === userId ? { ...user, status } : user,
    )
    const user = state.users.find((item) => item.id === userId)
    addPlatformAudit(state, `${status} platform user`, user?.name || userId)
    writeState(state)
    return user
  },
  updateSupportTicket(ticketId, values) {
    const state = readState()
    state.support = state.support.map((ticket) =>
      ticket.id === ticketId ? { ...ticket, ...values } : ticket,
    )
    const ticket = state.support.find((item) => item.id === ticketId)
    addPlatformAudit(state, 'Updated customer support ticket', ticket?.subject || ticketId)
    writeState(state)
    return ticket
  },
  recordAudit(action, target, actor = 'Nexora Super Admin') {
    const state = readState()
    addPlatformAudit(state, action, target, actor)
    return writeState(state)
  },
}
