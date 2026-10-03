import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import Dashboard from './Dashboard'
import AdminDashboard from './AdminDashboard'

const click = (name: string | RegExp, index = 0) =>
  fireEvent.click(screen.getAllByRole('button', { name })[index])

describe('member dashboard', () => {
  it('opens on ongoing auctions and switches sections from the sidebar', () => {
    render(<Dashboard />, { wrapper: MemoryRouter })
    expect(screen.getByRole('heading', { name: 'Ongoing Auctions' })).toBeInTheDocument()

    click('Statistics')
    expect(screen.getByText('Monthly Sales Trend (2026)')).toBeInTheDocument()

    click(/^Profile/)
    click('Payments')
    expect(screen.getByText('2026 Season Payments')).toBeInTheDocument()
  })

  it('lodges a claim and lists it under My Claims', () => {
    render(<Dashboard />, { wrapper: MemoryRouter })
    click(/Lodge a Claim/)

    const submit = screen.getByRole('button', { name: 'Submit Claim' })
    expect(submit).toBeDisabled()

    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'Fraud' } })
    fireEvent.change(screen.getAllByRole('textbox')[0], { target: { value: 'Short delivery' } })
    fireEvent.click(submit)

    expect(screen.getByText('Claim ID: TCTA-CLM-2026-00002')).toBeInTheDocument()

    click('View All Claims')
    expect(screen.getByText('Short delivery')).toBeInTheDocument()
    expect(screen.getByText('TCTA-CLM-2026-00001')).toBeInTheDocument()
  })

  it('opens and closes the document preview', () => {
    render(<Dashboard />, { wrapper: MemoryRouter })
    click(/^Profile/)
    click('Documents')
    click('Preview')
    expect(screen.getByText('Document Preview')).toBeInTheDocument()
    click('Close')
    expect(screen.queryByText('Document Preview')).not.toBeInTheDocument()
  })
})

describe('admin dashboard', () => {
  it('opens on the overview and switches sections, updating the page title', () => {
    render(<AdminDashboard />, { wrapper: MemoryRouter })
    expect(screen.getByText('Admin Overview')).toBeInTheDocument()

    click(/^Settings$/)
    expect(screen.getByText('General Settings')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: 'Settings' })).toBeInTheDocument()
  })

  it('shows the auction sub-sections from the expandable sidebar menu', () => {
    render(<AdminDashboard />, { wrapper: MemoryRouter })
    click(/^Auctions/)
    click('Auction History')
    expect(screen.getByRole('heading', { level: 2, name: 'Auction History' })).toBeInTheDocument()
  })

  it('shows the signed-in admin email', () => {
    localStorage.setItem('adminEmail', 'admin@tcta.or.tz')
    render(<AdminDashboard />, { wrapper: MemoryRouter })
    expect(screen.getByText('admin@tcta.or.tz')).toBeInTheDocument()
  })
})
