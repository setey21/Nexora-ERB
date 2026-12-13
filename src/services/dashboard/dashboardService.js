export const DASHBOARD_MOCK_DATA = {
  'company-addis-tech': {
    sales: {
      today: 38450,
      transactions: 18,
      customers: 12,
      trend: [
        { label: 'Mon', amount: 22000 },
        { label: 'Tue', amount: 28500 },
        { label: 'Wed', amount: 26400 },
        { label: 'Thu', amount: 33100 },
        { label: 'Fri', amount: 38450 },
        { label: 'Sat', amount: 30200 },
        { label: 'Sun', amount: 34800 },
      ],
    },
    inventory: {
      stockUnits: 2840,
      stockValue: 986400,
      lowStock: 7,
      movements: 24,
      recent: [
        { id: 'MOV-1042', title: 'Stock received', detail: 'Main Warehouse', amount: '+120 units' },
        { id: 'MOV-1041', title: 'Stock issued', detail: 'Retail Store', amount: '-18 units' },
        { id: 'MOV-1040', title: 'Stock adjusted', detail: 'Main Warehouse', amount: '+4 units' },
      ],
    },
    accounting: {
      cash: 625400,
      receivables: 146200,
      payables: 91800,
      recentPayments: [
        { id: 'PAY-882', title: 'Customer payment', detail: 'Ahmed Trading', amount: '18,500 ETB' },
        { id: 'PAY-881', title: 'Supplier payment', detail: 'Global Electronics', amount: '42,000 ETB' },
      ],
    },
  },
  'company-habesha-fashion': {
    sales: {
      today: 12750,
      transactions: 9,
      customers: 6,
      trend: [
        { label: 'Mon', amount: 9800 },
        { label: 'Tue', amount: 11200 },
        { label: 'Wed', amount: 10400 },
        { label: 'Thu', amount: 12050 },
        { label: 'Fri', amount: 12750 },
      ],
    },
  },
  'company-freshmart': {
    inventory: {
      stockUnits: 6200,
      stockValue: 742500,
      lowStock: 15,
      movements: 38,
      recent: [],
    },
  },
}

export const dashboardService = {
  async getDashboard(businessId) {
    return DASHBOARD_MOCK_DATA[businessId] || {}
  },
}
