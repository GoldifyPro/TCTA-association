import { ReactNode } from 'react'

export interface TableColumn {
  key: string
  label: string
  render?: (value: any, row: any) => ReactNode
  width?: string
}

interface AdminTableProps {
  columns: TableColumn[]
  data: any[]
  actions?: (row: any) => ReactNode
}

export function AdminTable({ columns, data, actions }: AdminTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full" style={{ borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ backgroundColor: '#1B3D2B', color: 'white' }}>
            {columns.map(col => (
              <th
                key={col.key}
                className="px-6 py-3 text-left text-sm font-semibold"
                style={{ width: col.width }}
              >
                {col.label}
              </th>
            ))}
            {actions && <th className="px-6 py-3 text-center text-sm font-semibold">Actions</th>}
          </tr>
        </thead>
        <tbody>
          {data.map((row, i) => (
            <tr key={i} style={{ borderBottom: '1px solid #E0D8CE' }}>
              {columns.map(col => (
                <td
                  key={col.key}
                  className="px-6 py-4 text-sm"
                  style={{ color: '#1A1714' }}
                >
                  {col.render ? col.render(row[col.key], row) : row[col.key]}
                </td>
              ))}
              {actions && <td className="px-6 py-4 text-center">{actions(row)}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
