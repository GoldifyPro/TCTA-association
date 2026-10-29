import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitForElementToBeRemoved, within } from '@testing-library/react'
import { seasonOf, todayISO } from '../lib/format'
import { Providers, signInAs } from '../tests/providers'
import Dashboard from './Dashboard'
import AdminDashboard from './AdminDashboard'
import MessagesSection from './admin-dashboard/sections/MessagesSection'
import { replyToMessage } from '../api/contact'
import type { ContactMessage } from '../api/types'
import { backFromHistory, openHistory } from '../tests/history'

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

  it('invites a paid-up member to the WhatsApp group until they hide it, and keeps it on Account', () => {
    const { unmount } = render(<Dashboard />, { wrapper: Providers })
    expect(screen.getByRole('link', { name: 'Join Group' })).toHaveAttribute('href', 'https://chat.whatsapp.com/TCTADemoMembersGroup')

    click('Hide')
    expect(screen.queryByRole('link', { name: 'Join Group' })).not.toBeInTheDocument()
    unmount()
    render(<Dashboard />, { wrapper: Providers })
    expect(screen.queryByRole('link', { name: 'Join Group' })).not.toBeInTheDocument()

    click(/^Profile/)
    click('Account')
    expect(screen.getByRole('link', { name: 'Join Group' })).toBeInTheDocument()
  })

  it('opens Account from the menu under the member’s initials', () => {
    render(<Dashboard />, { wrapper: Providers })
    fireEvent.click(screen.getByRole('button', { name: 'Account menu' }))
    expect(screen.getAllByRole('button', { name: 'Sign Out' })).toHaveLength(2) // the menu's and the wide-screen button
    fireEvent.click(screen.getByRole('button', { name: 'Account' }))
    expect(screen.getByRole('heading', { name: 'Account' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Account' })).not.toBeInTheDocument()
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

  it('previews documents in a window, steps through them and closes', async () => {
    URL.createObjectURL = vi.fn(() => 'blob:document')
    URL.revokeObjectURL = vi.fn()
    render(<Dashboard />, { wrapper: Providers })
    click(/^Profile/)
    click('Documents')
    click('Preview')
    const viewer = screen.getByRole('dialog')
    // Sample files are plain text, so the window offers Open / Download for them.
    expect(await within(viewer).findByText("This file can't be shown here")).toBeInTheDocument()
    expect(within(viewer).getByText(/^1 of \d+$/)).toBeInTheDocument()
    fireEvent.click(within(viewer).getByRole('button', { name: 'Next' }))
    expect(within(screen.getByRole('dialog')).getByText(/^2 of \d+$/)).toBeInTheDocument()
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Close' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})

describe('admin dashboard', () => {
  it('sets the members WhatsApp group link in Settings', async () => {
    signInAs('ADMIN')
    render(<AdminDashboard />, { wrapper: Providers })
    click('Settings')
    const card = (await screen.findByRole('heading', { name: 'Members WhatsApp Group' })).parentElement!.parentElement as HTMLElement
    expect(within(card).getByText('https://chat.whatsapp.com/TCTADemoMembersGroup')).toBeInTheDocument()

    fireEvent.click(within(card).getByRole('button', { name: 'Edit' }))
    fireEvent.change(within(card).getByRole('textbox'), { target: { value: 'https://chat.whatsapp.com/NewLink' } })
    fireEvent.click(within(card).getByRole('button', { name: 'Save' }))
    expect(await within(card).findByText('https://chat.whatsapp.com/NewLink')).toBeInTheDocument()
  })

  it('opens on the overview and switches sections, updating the page title', () => {
    render(<AdminDashboard />, { wrapper: Providers })
    expect(screen.getByText('Admin Overview')).toBeInTheDocument()

    click(/^Settings$/)
    expect(screen.getByText('General Settings')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: 'Settings' })).toBeInTheDocument()
  })

  it('edits the website contact details and sends a test email from Settings', async () => {
    render(<AdminDashboard />, { wrapper: Providers })
    click(/^Settings$/)
    expect(await screen.findByText('+255 757 123 456')).toBeInTheDocument()
    expect(screen.getByText('mail.tcta.co.tz:587 (TLS)')).toBeInTheDocument()

    click('Edit', 1)
    fireEvent.change(screen.getByLabelText('Phone number'), { target: { value: '+255 23 233 3000' } })
    click('Save')
    expect(await screen.findByText('+255 23 233 3000')).toBeInTheDocument()

    click('Send test email')
    expect(await screen.findByRole('status')).toHaveTextContent('Demo mode: no email was sent.')
  })

  it('adds, edits and deletes a Sales Catalogue product', async () => {
    render(<AdminDashboard />, { wrapper: Providers })
    click(/^Sales Catalogue/)
    click('+ Add Product')
    let dialog = screen.getByRole('dialog', { name: 'Add Product' })
    const add = within(dialog).getByRole('button', { name: 'Add Product' })
    expect(add).toBeDisabled()
    fireEvent.change(within(dialog).getByLabelText('Product name'), { target: { value: 'Cashew Apple Juice' } })
    fireEvent.change(within(dialog).getByLabelText('Category'), { target: { value: 'Processed' } })
    fireEvent.change(within(dialog).getByLabelText('Price (TZS per kg)'), { target: { value: '2,500' } })
    fireEvent.change(within(dialog).getByLabelText('Available quantity (tonnes)'), { target: { value: '40' } })
    fireEvent.click(add)
    const row = (await screen.findByText('Cashew Apple Juice')).closest('tr') as HTMLElement
    expect(row).toHaveTextContent('2,500')

    fireEvent.click(within(row).getByRole('button', { name: 'Edit Cashew Apple Juice' }))
    dialog = screen.getByRole('dialog', { name: 'Edit Cashew Apple Juice' })
    fireEvent.change(within(dialog).getByLabelText('Status'), { target: { value: 'OUT_OF_STOCK' } })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Save' }))
    await waitForElementToBeRemoved(() => screen.queryByRole('dialog'))
    expect(screen.getByText('Cashew Apple Juice').closest('tr')).toHaveTextContent('Out of Stock')

    fireEvent.click(within(screen.getByText('Cashew Apple Juice').closest('tr') as HTMLElement).getByRole('button', { name: /^Edit/ }))
    fireEvent.click(screen.getByRole('button', { name: 'Delete…' }))
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }))
    await waitForElementToBeRemoved(() => screen.queryByText('Cashew Apple Juice'))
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

    let dialog = screen.getByRole('dialog', { name: 'Claim TCTA-CLM-2026-00002' })
    expect(within(dialog).getByText('Delivered quantity was below the contracted weight.')).toBeInTheDocument()
    let history = await openHistory()
    expect(within(history).getAllByRole('listitem')).toHaveLength(1)
    expect(within(history).getByText('Claim lodged')).toBeInTheDocument()
    dialog = await backFromHistory()

    const save = within(dialog).getByRole('button', { name: 'Save' })
    expect(save).toBeDisabled()
    fireEvent.change(within(dialog).getByRole('combobox'), { target: { value: 'RESOLVED' } })
    fireEvent.change(within(dialog).getByPlaceholderText('The member sees this on My Claims.'), { target: { value: 'Settled with the buyer.' } })
    fireEvent.change(within(dialog).getByPlaceholderText('Only TCTA staff see this.'), { target: { value: 'Buyer paid 3% less.' } })
    fireEvent.click(save)

    await waitForElementToBeRemoved(() => screen.queryByRole('dialog'))
    expect(screen.getByText('Resolved')).toBeInTheDocument()

    click('View', 1)
    history = await openHistory()
    // Newest first.
    const entries = within(history).getAllByRole('listitem')
    expect(entries).toHaveLength(2)
    expect(entries[0]).toHaveTextContent('TCTA Admin')
    expect(entries[0]).toHaveTextContent('Status: Submitted → Resolved')
    expect(entries[0]).toHaveTextContent('Response to member: Settled with the buyer.')
    expect(entries[0]).toHaveTextContent('Internal note: Buyer paid 3% less.')
    const reopened = await backFromHistory()
    expect(within(reopened).getByPlaceholderText('The member sees this on My Claims.')).toHaveValue('')
    click('Cancel')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('shows the signed-in admin email', () => {
    signInAs('ADMIN', 'admin@tcta.co.tz')
    render(<AdminDashboard />, { wrapper: Providers })
    expect(screen.getByText('admin@tcta.co.tz')).toBeInTheDocument()
  })

  it('searches messages and filters them by subject', () => {
    render(<AdminDashboard />, { wrapper: Providers })
    click(/^Messages/)
    click(/^All \(/)
    const list = () => screen.getByRole('list', { name: 'Messages' })
    expect(within(list()).getByText('Rehema Mussa')).toBeInTheDocument()
    expect(within(list()).getByText('John Peter')).toBeInTheDocument()

    fireEvent.change(screen.getByRole('searchbox', { name: 'Search messages' }), { target: { value: 'mtwara hours' } })
    expect(within(list()).queryByText('Rehema Mussa')).not.toBeInTheDocument()
    expect(within(list()).getByText('John Peter')).toBeInTheDocument()

    fireEvent.change(screen.getByRole('combobox', { name: 'Subject' }), { target: { value: 'MEMBERSHIP' } })
    expect(screen.getByText('No messages match your search.')).toBeInTheDocument()
  })

  it('replies to a message from the dashboard and keeps the reply with it', async () => {
    render(<AdminDashboard />, { wrapper: Providers })
    click(/^Messages/)
    const send = screen.getByRole('button', { name: 'Send reply' })
    expect(send).toBeDisabled()
    fireEvent.change(screen.getByRole('textbox', { name: 'Reply to Rehema Mussa' }), { target: { value: 'Please apply online.' } })
    fireEvent.click(send)

    expect(await screen.findByText('Reply sent to rehema@example.com. The message is now under Handled.')).toBeInTheDocument()
    expect(screen.getByText('No new messages.')).toBeInTheDocument()
    click(/^Handled \(/)
    fireEvent.click(within(screen.getByRole('list', { name: 'Messages' })).getByRole('button', { name: /Rehema Mussa/ }))
    expect(within(screen.getByRole('list', { name: 'Replies sent' })).getByText('Please apply online.')).toBeInTheDocument()
  })

  it('moves a message to Deleted and restores it', async () => {
    render(<AdminDashboard />, { wrapper: Providers })
    click(/^Messages/)
    click(/^All \(/)
    click('Delete…')
    click('Delete')
    fireEvent.click(await screen.findByRole('button', { name: /^Deleted \(1\)/ }))
    expect(screen.getByText(/^Deleted by .* removed for good 30 days after deletion\.$/)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /^Reply/ })).not.toBeInTheDocument()

    click('Restore')
    expect(await screen.findByText('Nothing in Deleted.')).toBeInTheDocument()
  })

  it('inserts a saved reply with the sender’s name and saves a reply as a new one', async () => {
    render(<AdminDashboard />, { wrapper: Providers })
    click(/^Messages/)
    click(/^All \(/)
    fireEvent.click(within(screen.getByRole('list', { name: 'Messages' })).getByRole('button', { name: /John Peter/ }))
    const card = screen.getByRole('region', { name: 'Open message' })
    fireEvent.change(within(card).getByRole('combobox', { name: 'Insert a saved reply' }), { target: { value: '2' } })
    const draft = within(card).getByRole('textbox', { name: 'Reply to John Peter' }) as HTMLTextAreaElement
    expect(draft.value).toMatch(/^Dear John Peter,\n\nThank you for your message\./)

    fireEvent.change(draft, { target: { value: 'Dear John Peter, the centre opens at 8:00.' } })
    fireEvent.click(within(card).getByRole('button', { name: 'Save as a saved reply' }))
    fireEvent.change(within(card).getByRole('textbox', { name: 'Saved reply title' }), { target: { value: 'Opening hours' } })
    fireEvent.click(within(card).getByRole('button', { name: 'Save' }))
    expect(await within(card).findByRole('button', { name: 'Saved as a saved reply ✓' })).toBeInTheDocument()

    fireEvent.click(await screen.findByRole('button', { name: 'Saved replies (3)' }))
    const dialog = screen.getByRole('dialog', { name: 'Saved Replies' })
    expect(within(dialog).getByText('Opening hours')).toBeInTheDocument()
    expect(within(dialog).getByText('Dear {name}, the centre opens at 8:00.')).toBeInTheDocument()

    fireEvent.click(within(dialog).getByRole('button', { name: '+ New Saved Reply' }))
    fireEvent.change(within(dialog).getByPlaceholderText('e.g. Membership: documents needed'), { target: { value: 'Fees' } })
    fireEvent.change(within(dialog).getByRole('textbox', { name: 'Reply' }), { target: { value: 'Dear {name}, the fees are on the Payment page.' } })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Add Saved Reply' }))
    expect(await within(dialog).findByText('Fees')).toBeInTheDocument()
  })

  it('refuses a reply when another admin answered meanwhile', async () => {
    await expect(replyToMessage(1, 'Second answer', 0, 'Admin')).rejects.toMatchObject({ status: 409 })
  })

  it('shows 20 messages at a time', () => {
    const many: ContactMessage[] = Array.from({ length: 25 }, (_, i) => ({
      id: i + 1, name: `Sender ${i + 1}`, email: `s${i + 1}@example.com`, phone: '', subject: 'GENERAL', message: 'Hello',
      receivedAt: '2026-10-01T10:00:00+03:00', handled: false, handledByName: '', handledAt: null, note: '',
      deletedAt: null, deletedByName: '', replies: [],
    }))
    render(<MessagesSection messages={many} onChanged={() => {}} />, { wrapper: Providers })
    const rows = () => within(screen.getByRole('list', { name: 'Messages' })).getAllByRole('listitem')
    expect(rows()).toHaveLength(20)
    click('Show more (5 older)')
    expect(rows()).toHaveLength(25)
  })
})
