import { cloneElement, isValidElement } from 'react'
import { useTranslation } from 'react-i18next'
import { translateUi } from '../../i18n/uiText'

function localizeStatusContent(content) {
  if (typeof content === 'string') return translateUi(content)
  if (Array.isArray(content)) return content.map(localizeStatusContent)
  if (isValidElement(content)) {
    return cloneElement(content, content.props, localizeStatusContent(content.props.children))
  }
  return content
}

export default function Table({ columns, rows, emptyMessage = 'No records found.' }) {
  useTranslation()
  return (
    <div className="min-w-0 max-w-full overflow-x-auto overscroll-x-contain">
      <table className="w-full border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50">
            {columns.map((column) => (
              <th key={column.key} className="whitespace-nowrap px-4 py-3 font-semibold text-slate-600">
                {translateUi(column.label)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td className="px-4 py-10 text-center text-slate-500" colSpan={columns.length}>
                {translateUi(emptyMessage)}
              </td>
            </tr>
          ) : (
            rows.map((row, rowIndex) => (
              <tr
                key={row.id || row.metric || `${rowIndex}-${Object.values(row)[0] || 'row'}`}
                className="border-b border-slate-100 last:border-0 hover:bg-slate-50/70"
              >
                {columns.map((column) => (
                  <td key={column.key} className="px-4 py-3 text-slate-700">
                    {column.key === 'status'
                      ? localizeStatusContent(column.render ? column.render(row[column.key], row) : row[column.key])
                      : column.render ? column.render(row[column.key], row) : row[column.key]}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}
