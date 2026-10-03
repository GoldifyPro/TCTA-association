import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { StatusBadge } from './StatusBadge'

describe('StatusBadge Component', () => {
  it('renders active status', () => {
    render(<StatusBadge status="ACTIVE" />)
    expect(screen.getByText(/active/i)).toBeInTheDocument()
  })

  it('renders pending status', () => {
    render(<StatusBadge status="PENDING" />)
    expect(screen.getByText(/pending/i)).toBeInTheDocument()
  })

  it('renders with correct background color for active', () => {
    const { container } = render(<StatusBadge status="ACTIVE" />)
    const badge = container.querySelector('span')
    expect(badge).toHaveStyle({ backgroundColor: '#C9E5D4' })
  })

  it('renders with correct background color for pending', () => {
    const { container } = render(<StatusBadge status="PENDING" />)
    const badge = container.querySelector('span')
    expect(badge).toHaveStyle({ backgroundColor: '#FAF0D4' })
  })

  it('renders review status', () => {
    render(<StatusBadge status="REVIEW" />)
    expect(screen.getByText(/review/i)).toBeInTheDocument()
  })

  it('renders with custom className', () => {
    const { container } = render(
      <StatusBadge status="ACTIVE" className="custom" />
    )
    expect(container.querySelector('span')).toHaveClass('custom')
  })

  it('is accessible with role', () => {
    render(<StatusBadge status="ACTIVE" />)
    const badge = screen.getByText(/active/i).closest('span')
    expect(badge).toBeInTheDocument()
  })

  it('displays status text correctly', () => {
    const { rerender } = render(<StatusBadge status="ACTIVE" />)
    expect(screen.getByText(/active/i)).toBeInTheDocument()

    rerender(<StatusBadge status="PENDING" />)
    expect(screen.getByText(/pending/i)).toBeInTheDocument()
  })
})
