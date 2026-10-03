import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { LineChart } from './LineChart'

describe('LineChart Component', () => {
  const sampleData = [
    { month: 'Jan', value: 100 },
    { month: 'Feb', value: 150 },
    { month: 'Mar', value: 120 },
    { month: 'Apr', value: 200 },
  ]

  it('renders chart container', () => {
    const { container } = render(
      <LineChart data={sampleData} title="Monthly Trends" />
    )
    expect(container.querySelector('svg')).toBeInTheDocument()
  })

  it('renders chart title', () => {
    render(<LineChart data={sampleData} title="Monthly Trends" />)
    expect(screen.getByText('Monthly Trends')).toBeInTheDocument()
  })

  it('displays month labels', () => {
    render(<LineChart data={sampleData} title="Test" />)
    expect(screen.getByText('Jan')).toBeInTheDocument()
    expect(screen.getByText('Apr')).toBeInTheDocument()
  })

  it('renders with grid lines', () => {
    const { container } = render(
      <LineChart data={sampleData} title="Grid Chart" />
    )
    const lines = container.querySelectorAll('line')
    expect(lines.length).toBeGreaterThan(0)
  })

  it('handles empty data gracefully', () => {
    render(<LineChart data={[]} title="Empty Chart" />)
    expect(screen.getByText('Empty Chart')).toBeInTheDocument()
  })

  it('renders data points', () => {
    const { container } = render(
      <LineChart data={sampleData} title="Points" />
    )
    const circles = container.querySelectorAll('circle')
    expect(circles.length).toBeGreaterThan(0)
  })

  it('displays axis labels', () => {
    render(<LineChart data={sampleData} title="Axis Labels" />)
    // Should have month labels on x-axis
    expect(screen.getByText('Jan')).toBeInTheDocument()
  })

  it('handles single data point', () => {
    const singleData = [{ month: 'Jan', value: 100 }]
    render(<LineChart data={singleData} title="Single Point" />)
    expect(screen.getByText('Jan')).toBeInTheDocument()
  })

  it('renders with consistent proportions', () => {
    const { container } = render(
      <LineChart data={sampleData} title="Proportional" />
    )
    const svg = container.querySelector('svg')
    expect(svg).toHaveAttribute('viewBox')
  })
})
