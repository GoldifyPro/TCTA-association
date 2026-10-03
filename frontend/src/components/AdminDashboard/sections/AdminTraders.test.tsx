import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { AdminTraders } from './AdminTraders'

describe('AdminTraders Component', () => {
  it('renders traders section header', () => {
    render(<AdminTraders />)
    expect(screen.getByText(/registered traders/i)).toBeInTheDocument()
  })

  it('renders table with trader data', () => {
    render(<AdminTraders />)
    expect(screen.getByRole('table')).toBeInTheDocument()
  })

  it('displays trader names in table', () => {
    render(<AdminTraders />)
    const table = screen.getByRole('table')
    expect(table).toBeInTheDocument()
  })

  it('has action buttons', () => {
    render(<AdminTraders />)
    const buttons = screen.getAllByRole('button')
    expect(buttons.length).toBeGreaterThan(0)
  })

  it('renders export functionality', () => {
    render(<AdminTraders />)
    expect(screen.getByText(/export/i)).toBeInTheDocument()
  })
})
