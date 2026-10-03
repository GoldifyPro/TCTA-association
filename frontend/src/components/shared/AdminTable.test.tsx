import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { AdminTable } from './AdminTable'

describe('AdminTable Component', () => {
  const sampleColumns = [
    { key: 'id', label: 'ID' },
    { key: 'name', label: 'Name' },
    { key: 'email', label: 'Email' },
    { key: 'status', label: 'Status' },
  ]

  const sampleData = [
    { id: '1', name: 'John Doe', email: 'john@example.com', status: 'ACTIVE' },
    { id: '2', name: 'Jane Smith', email: 'jane@example.com', status: 'PENDING' },
  ]

  it('renders table element', () => {
    const { container } = render(
      <AdminTable columns={sampleColumns} data={sampleData} />
    )
    expect(container.querySelector('table')).toBeInTheDocument()
  })

  it('renders column headers', () => {
    render(
      <AdminTable columns={sampleColumns} data={sampleData} />
    )
    expect(screen.getByText('ID')).toBeInTheDocument()
    expect(screen.getByText('Name')).toBeInTheDocument()
    expect(screen.getByText('Email')).toBeInTheDocument()
  })

  it('renders table data rows', () => {
    render(
      <AdminTable columns={sampleColumns} data={sampleData} />
    )
    expect(screen.getByText('John Doe')).toBeInTheDocument()
    expect(screen.getByText('jane@example.com')).toBeInTheDocument()
  })

  it('renders action column when provided', () => {
    render(
      <AdminTable
        columns={sampleColumns}
        data={sampleData}
        actions={(row) => <button>Edit {row.id}</button>}
      />
    )
    expect(screen.getByText('Edit 1')).toBeInTheDocument()
    expect(screen.getByText('Edit 2')).toBeInTheDocument()
  })

  it('renders with proper thead structure', () => {
    const { container } = render(
      <AdminTable columns={sampleColumns} data={sampleData} />
    )
    expect(container.querySelector('thead')).toBeInTheDocument()
  })

  it('renders with tbody for data', () => {
    const { container } = render(
      <AdminTable columns={sampleColumns} data={sampleData} />
    )
    expect(container.querySelector('tbody')).toBeInTheDocument()
  })

  it('handles empty data gracefully', () => {
    render(
      <AdminTable columns={sampleColumns} data={[]} />
    )
    expect(screen.getByText('ID')).toBeInTheDocument()
  })

  it('renders each data row in tbody', () => {
    const { container } = render(
      <AdminTable columns={sampleColumns} data={sampleData} />
    )
    const rows = container.querySelectorAll('tbody tr')
    expect(rows.length).toBe(2)
  })

  it('applies custom render functions', () => {
    const columnsWithRender = [
      { key: 'id', label: 'ID' },
      {
        key: 'name',
        label: 'Name',
        render: (value: string) => `${value.toUpperCase()}`,
      },
    ]
    render(
      <AdminTable columns={columnsWithRender} data={sampleData} />
    )
    expect(screen.getByText('JOHN DOE')).toBeInTheDocument()
  })
})
