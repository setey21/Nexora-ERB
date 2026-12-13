import { formatLocaleDate } from '../../i18n/formatters.js'
import { translateUi } from '../../i18n/uiText.js'
import { coreDataService } from '../core/coreDataService'
import { inventoryService } from '../inventory/inventoryService'
import { jsPDF } from 'jspdf'
import {
  Document,
  HeadingLevel,
  Packer,
  Paragraph,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from 'docx'

export function getReportData(businessId, warehouses = []) {
  const sales = coreDataService.list(businessId, 'sales')
  const procurement = coreDataService.list(businessId, 'procurement')
  const inventorySummary = inventoryService.getSummary(businessId, warehouses)
  const inventory = inventorySummary.balances
  const inventoryMovements = inventorySummary.movements
  const accounting = coreDataService.list(businessId, 'accounting')

  const salesByStatus = ['Draft', 'Confirmed', 'Completed', 'Returned'].map((status) => ({
    name: status,
    value: sales.filter((item) => (item.status || 'Draft') === status).length,
  }))
  const procurementByStatus = [
    'Draft',
    'Submitted',
    'Approved',
    'Partially Received',
    'Completed',
  ].map((status) => ({
    name: status,
    value: procurement.filter((item) => (item.status || 'Draft') === status).length,
  }))
  const stockData = inventory.map((item) => ({
    name: item.productName || item.name || 'Unknown',
    quantity: Number(item.quantity || 0),
    minimum: Number(item.minimum || 0),
  }))
  const totals = {
    sales: sales.reduce((sum, item) => sum + Number(item.total || 0), 0),
    completedSales: sales
      .filter((item) => item.status === 'Completed')
      .reduce((sum, item) => sum + Number(item.total || 0), 0),
    procurement: procurement.reduce((sum, item) => sum + Number(item.total || 0), 0),
    receivables: accounting
      .filter((item) => item.status === 'Posted')
      .reduce((sum, item) => sum + Number(item.debit || 0) - Number(item.credit || 0), 0),
    inventoryUnits: inventorySummary.stockUnits,
    inventoryValue: inventorySummary.stockValue,
    lowStock: inventorySummary.lowStock,
    receivedValue: procurement.reduce(
      (sum, item) =>
        sum +
        (Number(item.receivedQuantity || 0) *
          (Number(item.quantity || 0)
            ? Number(item.total || 0) / Number(item.quantity)
            : 0)),
      0,
    ),
  }

  const relationships = [
    ...sales.map((sale) => {
      const stockLink = inventoryMovements.find(
        (movement) =>
          movement.reference === sale.invoiceNumber ||
          movement.reference === `RETURN-${sale.invoiceNumber}`,
      )
      const journalLink = accounting.find(
        (entry) =>
          entry.reference === sale.invoiceNumber ||
          entry.reversalOf === sale.invoiceNumber,
      )
      return {
        sourceType: 'Sale',
        reference: sale.invoiceNumber,
        sourceStatus: sale.status || 'Draft',
        stockLink: stockLink ? 'Linked' : 'Not linked',
        accountingLink: journalLink ? 'Linked' : 'Not linked',
        amount: Number(sale.total || 0),
        integrity:
          (sale.status === 'Completed' || sale.status === 'Returned') &&
          stockLink &&
          journalLink
            ? 'Complete'
            : 'Pending',
      }
    }),
    ...procurement.map((order) => {
      const stockLinks = inventoryMovements.filter((movement) =>
        movement.reference?.includes(order.reference),
      )
      const accountingLinks = accounting.filter((entry) =>
        entry.reference?.includes(order.reference),
      )
      return {
        sourceType: 'Purchase order',
        reference: order.reference,
        sourceStatus: order.status || 'Draft',
        stockLink: stockLinks.length ? 'Linked' : 'Not linked',
        accountingLink: accountingLinks.length ? 'Linked' : 'Not linked',
        amount: Number(order.total || 0),
        integrity:
          Number(order.receivedQuantity || 0) > 0 &&
          stockLinks.length &&
          accountingLinks.length
            ? 'Complete'
            : 'Pending',
      }
    }),
  ]

  const crossModuleData = [
    { name: 'Sales', value: totals.completedSales },
    { name: 'Procurement', value: totals.receivedValue },
    { name: 'Inventory', value: totals.inventoryValue },
  ]

  return {
    sales,
    procurement,
    inventory,
    accounting,
    salesByStatus,
    procurementByStatus,
    stockData,
    totals,
    relationships,
    crossModuleData,
  }
}

export function exportReportCsv(fileName, rows) {
  const headers = Object.keys(rows[0] || {})
  const csv = [
    headers.join(','),
    ...rows.map((row) =>
      headers
        .map((header) => `"${String(row[header] ?? '').replace(/"/g, '""')}"`)
        .join(','),
    ),
  ].join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  link.click()
  URL.revokeObjectURL(url)
}

function downloadBlob(fileName, blob) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  link.click()
  URL.revokeObjectURL(url)
}

export function exportReportPdf(fileName, title, rows) {
  const pdf = new jsPDF()
  pdf.setProperties({ title })
  pdf.setFontSize(16)
  pdf.text(title, 14, 18)
  pdf.setFontSize(10)

  let y = 30
  const headers = Object.keys(rows[0] || {})
  if (!headers.length) {
    pdf.text('No report records exist.', 14, y)
  } else {
    pdf.setFont(undefined, 'bold')
    pdf.text(headers.join('  |  ').slice(0, 180), 14, y)
    pdf.setFont(undefined, 'normal')
    y += 8

    rows.forEach((row) => {
      if (y > 278) {
        pdf.addPage()
        y = 18
      }
      const line = headers
        .map((header) => String(row[header] ?? ''))
        .join('  |  ')
        .slice(0, 180)
      pdf.text(line, 14, y)
      y += 7
    })
  }

  pdf.save(fileName)
}

export async function exportReportWord(fileName, title, rows) {
  const headers = Object.keys(rows[0] || {})
  const headerRow = new TableRow({
    children: headers.map(
      (header) =>
        new TableCell({
          width: { size: 100 / Math.max(headers.length, 1), type: WidthType.PERCENTAGE },
          children: [new Paragraph({ children: [new TextRun({ text: header, bold: true })] })],
        }),
    ),
  })
  const bodyRows = rows.map(
    (row) =>
      new TableRow({
        children: headers.map(
          (header) =>
            new TableCell({
              children: [new Paragraph(String(row[header] ?? ''))],
            }),
        ),
      }),
  )

  const document = new Document({
    sections: [
      {
        children: [
          new Paragraph({
            text: title,
            heading: HeadingLevel.HEADING_1,
          }),
          new Paragraph(`${translateUi('Generated on')} ${formatLocaleDate(new Date(), { dateStyle: 'medium', timeStyle: 'short' })}`),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: headers.length ? [headerRow, ...bodyRows] : [],
          }),
          ...(headers.length
            ? []
            : [new Paragraph('No report records exist.')]),
        ],
      },
    ],
  })

  const blob = await Packer.toBlob(document)
  downloadBlob(fileName, blob)
}
