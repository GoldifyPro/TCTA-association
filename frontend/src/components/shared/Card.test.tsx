import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Card } from './Card'

describe('Card Component', () => {
  it('renders children', () => {
    render(<Card>Test Content</Card>)
    expect(screen.getByText('Test Content')).toBeInTheDocument()
  })

  it('renders with header', () => {
    render(
      <Card header={<h2>Header Text</h2>}>
        Content
      </Card>
    )
    expect(screen.getByText('Header Text')).toBeInTheDocument()
  })

  it('renders with footer', () => {
    render(
      <Card footer={<p>Footer Text</p>}>
        Content
      </Card>
    )
    expect(screen.getByText('Footer Text')).toBeInTheDocument()
  })

  it('renders with both header and footer', () => {
    render(
      <Card
        header={<h2>Header</h2>}
        footer={<p>Footer</p>}
      >
        Content
      </Card>
    )
    expect(screen.getByText('Header')).toBeInTheDocument()
    expect(screen.getByText('Content')).toBeInTheDocument()
    expect(screen.getByText('Footer')).toBeInTheDocument()
  })

  it('applies hover style when hover prop is true', () => {
    const { container } = render(<Card hover>Hoverable</Card>)
    expect(container.querySelector('div')).toHaveClass('cursor-pointer')
  })

  it('has correct shadow levels', () => {
    const { container } = render(<Card shadow="sm">Content</Card>)
    const card = container.querySelector('div')
    expect(card).toHaveStyle({ boxShadow: '0 1px 3px rgba(0, 0, 0, 0.08)' })
  })

  it('applies custom className', () => {
    const { container } = render(<Card className="custom-class">Content</Card>)
    expect(container.querySelector('div')).toHaveClass('custom-class')
  })
})
