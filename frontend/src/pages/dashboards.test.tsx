import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen, waitForElementToBeRemoved, within } from '@testing-library/react'
import { seasonOf, todayISO } from '../lib/format'
import { Providers, signInAs } from '../tests/providers'
import Dashboard from './Dashboard'
import AdminDashboard from './AdminDashboard'

const click = (name: string | RegExp, index = 0) =>
  fireEvent.click(screen.getAllByRole('button', { name })[index])

describe('member dashboard', () => {
  it('opens on ongoing auctions and switches sections from the sidebar', () => {
    render(<Dashboard />, { wrapper: Providers })
    expect(screen.getByRole('heading', { name: 'Ongoing Auctions' })).toBeInTheDocument()

    click('Statistics')
    expect(screen.getByText(`Monthly Sales Trend (${seasonOf(todayISO())})`)).toBeInTheDocument()

    click(/^Profile/)
    click('Payments')
    expect(screen.getByText('2026 Season Payments')).toBeInTheDocument()
  })

  it('lodges a claim and lists it under My Claims', async () => {
    render(<Dashboard />, { wrapper: Providers })
    click(/Lodge a Claim/)

    const submit = screen.getByRole('button', { name: 'Submit Claim' })
    expect(submit).toBeDisabled()

    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'Fraud' } })
    fireEvent.change(screen.getAllByRole('textbox')[0], { target: { value: 'Short delivery' } })
    fireEvent.click(submit)

    expect(await screen.findByText('Claim ID: TCTA-CLM-2026-00002')).toBeInTheDocument()

    click('View All Claims')
    expect(screen.getByText('Short delivery')).toBeInTheDocument()
    const ids = screen.getAllByText(/^TCTA-CLM-2026-\d+$/).map(el => el.textContent)
    expect(ids).toEqual(['TCTA-CLM-2026-00002', 'TCTA-CLM-2026-00001'])
  })

  it("shows TCTA's response on My Claims", () => {
    render(<Dashboard />, { wrapper: Providers })
    click('My Claims')
    expect(screen.getByText('TCTA response · 22 Sep 2026, 10:15')).toBeInTheDocument()
    expect(screen.getByText(/asked the warehouse operator in Mtwara to re-grade/)).toBeInTheDocument()
  })

  it('opens the phone menu from the header, reaches grouped sections and closes on choosing', () => {
    render(<Dashboard />, { wrapper: Providers })
    expect(screen.queryByRole('complementary', { name: 'Member menu' })).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Open menu' }))
    const menu = screen.getByRole('complementary', { name: 'Member menu' })
    fireEvent.click(within(menu).getByRole('button', { name: /^Profile/ }))
    fireEvent.click(within(menu).getByRole('button', { name: 'Payments' }))
    expect(screen.getByText('2026 Season Payments')).toBeInTheDocument()
    expect(screen.queryByRole('complementary', { name: 'Member menu' })).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Open menu' }))
    const again = screen.getByRole('complementary', { name: 'Member menu' })
    fireEvent.click(within(again).getByRole('button', { name: /^Auctions/ }))
    fireEvent.click(within(again).getByRole('button', { name: 'Auction History' }))
    expect(screen.getByRole('heading', { name: 'Auction History' })).toBeInTheDocument()
  })

  it('opens and closes the document preview', () => {
    render(<Dashboard />, { wrapper: Providers })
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
    render(<AdminDashboard />, { wrapper: Providers })
    expect(screen.getByText('Admin Overview')).toBeInTheDocument()

    click(/^Settings$/)
    expect(screen.getByText('General Settings')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: 'Settings' })).toBeInTheDocument()
  })

  it('shows the auction sub-sections from the expandable sidebar menu', () => {
    render(<AdminDashboard />, { wrapper: Providers })
    click(/^Auctions/)
    click('Auction History')
    expect(screen.getByRole('heading', { level: 2, name: 'Auction History' })).toBeInTheDocument()
  })

  it('expands the auction sub-sections in the mobile menu instead of opening an empty section', () => {
    const { container } = render(<AdminDashboard />, { wrapper: Providers })
    const mobileMenu = container.querySelectorAll('aside')[1] as HTMLElement

    fireEvent.click(within(mobileMenu).getByRole('button', { name: /^Auctions/ }))
    expect(screen.getByText('Admin Overview')).toBeInTheDocument()

    fireEvent.click(within(mobileMenu).getByRole('button', { name: 'Upcoming Auctions' }))
    expect(screen.getByRole('heading', { level: 2, name: 'Upcoming Auctions' })).toBeInTheDocument()
  })

  it('opens a claim, saves a status, response and note as one history entry, and updates the list', async () => {
    signInAs('ADMIN')
    render(<AdminDashboard />, { wrapper: Providers })
    click(/^Claims$/)
    click('View', 1)

    const dialog = screen.getByRole('dialog', { name: 'Claim TCTA-CLM-2026-00002' })
    expect(within(dialog).getByText('Delivered quantity was below the contracted weight.')).toBeInTheDocument()
    const history = within(dialog).getByRole('list', { name: 'History' })
    expect(within(history).getAllByRole('listitem')).toHaveLength(1)
    expect(within(history).getByText('Claim lodged')).toBeInTheDocument()

    const save = within(dialog).getByRole('button', { name: 'Save' })
    expect(save).toBeDisabled()
    fireEvent.change(within(dialog).getByRole('combobox'), { target: { value: 'RESOLVED' } })
    fireEvent.change(within(dialog).getByPlaceholderText('The member sees this on My Claims.'), { target: { value: 'Settled with the buyer.' } })
    fireEvent.change(within(dialog).getByPlaceholderText('Only TCTA staff see this.'), { target: { value: 'Buyer paid 3% less.' } })
    fireEvent.click(save)

    await waitForElementToBeRemoved(() => screen.queryByRole('dialog'))
    expect(screen.getByText('Resolved')).toBeInTheDocument()

    click('View', 1)
    const reopened = screen.getByRole('dialog')
    const entries = within(within(reopened).getByRole('list', { name: 'History' })).getAllByRole('listitem')
    expect(entries).toHaveLength(2)
    expect(entries[1]).toHaveTextContent('TCTA Admin')
    expect(entries[1]).toHaveTextContent('Status: Submitted → Resolved')
    expect(entries[1]).toHaveTextContent('Response to member: Settled with the buyer.')
    expect(entries[1]).toHaveTextContent('Internal note: Buyer paid 3% less.')
    expect(within(reopened).getByPlaceholderText('The member sees this on My Claims.')).toHaveValue('')
    click('Cancel')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('shows the signed-in admin email', () => {
    signInAs('ADMIN', 'admin@tcta.co.tz')
    render(<AdminDashboard />, { wrapper: Providers })
    expect(screen.getByText('admin@tcta.co.tz')).toBeInTheDocument()
  })
})
