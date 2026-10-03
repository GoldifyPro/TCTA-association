import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { PieChart } from './PieChart'

describe('PieChart Component', () => {
  const sampleData = [
    { name: 'Category A', value: 40, color: '#1B3D2B' },
    { name: 'Category B', value: 30, color: '#C49228' },
    { name: 'Category C', value: 30, color: '#C9E5D4' },
  ]

  it('renders chart container', () => {
    const { container } = render(
      <PieChart data={sampleData} title="Market Share" />
    )
    expect(container.querySelector('svg')).toBeInTheDocument()
  })

  it('renders chart title', () => {
    render(<PieChart data={sampleData} title="Market Share" />)
    expect(screen.getByText('Market Share')).toBeInTheDocument()
  })

  it('renders legend with all categories', () => {
    render(<PieChart data={sampleData} title="Test Chart" />)
    expect(screen.getByText('Category A')).toBeInTheDocument()
    expect(screen.getByText('Category B')).toBeInTheDocument()
    expect(screen.getByText('Category C')).toBeInTheDocument()
  })

  it('shows percentages in legend', () => {
    render(<PieChart data={sampleData} title="Test" />)
    const percentages = screen.getAllByText(/%/)
    expect(percentages.length).toBeGreaterThan(0)
  })

  it('renders with empty data gracefully', () => {
    render(<PieChart data={[]} title="Empty Chart" />)
    expect(screen.getByText('Empty Chart')).toBeInTheDocument()
  })

  it('handles single data point', () => {
    const singleData = [
      { name: 'Only One', value: 100, color: '#1B3D2B' },
    ]
    render(<PieChart data={singleData} title="Single" />)
    expect(screen.getByText('Only One')).toBeInTheDocument()
  })

  it('renders with custom colors', () => {
    const { container } = render(
      <PieChart data={sampleData} title="Colored Chart" />
    )
    const svg = container.querySelector('svg')
    expect(svg).toBeInTheDocument()
  })
})
