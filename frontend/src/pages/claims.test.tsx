import { afterEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitForElementToBeRemoved, within } from '@testing-library/react'
import { Providers, signInAs } from '../tests/providers'
import Dashboard from './Dashboard'
import AdminDashboard from './AdminDashboard'
import { mergeById, upsertById } from '../lib/collections'
import { openHistory } from '../tests/history'

const click = (name: string | RegExp, index = 0) => fireEvent.click(screen.getAllByRole('button', { name })[index])
const pdf = (name = 'ticket.pdf', bytes = 2048) => new File(['x'.repeat(bytes)], name, { type: 'application/pdf' })
const pickFiles = (...files: File[]) => fireEvent.change(screen.getByTestId('file-input'), { target: { files } })
const badges = (menuItem: RegExp = /Claims/) =>
  screen
    .queryAllByTestId('count-badge')
    .filter(badge => menuItem.test(badge.closest('button')?.textContent ?? ''))
    .map(badge => badge.textContent)

afterEach(() => vi.restoreAllMocks())

describe('member claims', () => {
  it('marks an unread TCTA response until the member has looked at My Claims', () => {
    render(<Dashboard />, { wrapper: Providers })
    expect(badges()).toEqual(['1']) // the sidebar's My Claims
    const phoneMenu = screen.getByRole('button', { name: 'Open menu' })
    expect(within(phoneMenu).getByTestId('count-badge')).toHaveTextContent('1') // and the phone menu button

    click('My Claims')
    expect(screen.getByText('New response')).toBeInTheDocument()
    expect(badges()).toEqual([])
    expect(within(phoneMenu).queryByTestId('count-badge')).not.toBeInTheDocument()

    click('Statistics')
    click('My Claims')
    expect(screen.queryByText('New response')).not.toBeInTheDocument()
    expect(badges()).toEqual([])
  })

  it('lodges a claim with evidence files and lists them on the claim', async () => {
    render(<Dashboard />, { wrapper: Providers })
    click(/Lodge a Claim/)
    expect(screen.getByRole('note', { name: 'Before you lodge a claim' })).toHaveTextContent('we do not guarantee or promise specific outcomes')
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'Quantity Shortage' } })
    fireEvent.change(screen.getAllByRole('textbox')[0], { target: { value: 'Short by 2 tonnes' } })
    pickFiles(pdf('ticket.pdf'), pdf('photo.png', 3 * 1024 * 1024))
    expect(screen.getByText(/photo\.png/)).toHaveTextContent('photo.png (3.0 MB)')

    click('Remove photo.png')
    fireEvent.click(screen.getByRole('button', { name: 'Submit Claim' }))
    await screen.findByText(/Claim ID:/)
    click('View All Claims')

    expect(screen.getByRole('button', { name: /ticket\.pdf \(2 KB\)/ })).toBeInTheDocument()
    expect(screen.queryByText(/photo\.png/)).not.toBeInTheDocument()
  })

  it('refuses files that are the wrong type or too large', () => {
    render(<Dashboard />, { wrapper: Providers })
    click(/Lodge a Claim/)

    pickFiles(new File(['x'], 'setup.exe'))
    expect(screen.getByRole('alert')).toHaveTextContent('setup.exe: Only PDF, JPEG or PNG files are accepted.')

    pickFiles(pdf('huge.pdf', 10 * 1024 * 1024 + 1))
    expect(screen.getByRole('alert')).toHaveTextContent('huge.pdf: This file is larger than 10MB.')
    expect(screen.queryByRole('button', { name: /Remove/ })).not.toBeInTheDocument()
  })

  it('replies to TCTA with a message and a file', async () => {
    render(<Dashboard />, { wrapper: Providers })
    click('My Claims')
    click('Reply')

    const send = screen.getByRole('button', { name: 'Send Reply' })
    expect(send).toBeDisabled()
    fireEvent.change(screen.getByPlaceholderText('Write a reply to TCTA...'), { target: { value: 'Ticket attached.' } })
    pickFiles(pdf('weighbridge.pdf'))
    fireEvent.click(send)

    expect(await screen.findByText(/^Your reply ·/)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Send Reply' })).not.toBeInTheDocument()
    expect(screen.getByText('Ticket attached.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /weighbridge\.pdf/ })).toBeInTheDocument()
  })

  it('opens an attachment in a new tab', async () => {
    const tab = { location: { href: '' }, close: vi.fn() }
    vi.spyOn(window, 'open').mockReturnValue(tab as unknown as Window)
    URL.createObjectURL = vi.fn(() => 'blob:evidence')
    URL.revokeObjectURL = vi.fn()
    render(<Dashboard />, { wrapper: Providers })
    click('My Claims')

    click(/grading-report\.pdf/)

    expect(window.open).toHaveBeenCalledWith('', '_blank')
    await vi.waitFor(() => expect(tab.location.href).toBe('blob:evidence'))
  })
})

describe('admin claims', () => {
  it('counts claims waiting on TCTA in the menu and clears the count once handled', async () => {
    signInAs('ADMIN')
    render(<AdminDashboard />, { wrapper: Providers })
    expect(badges()).toEqual(['1', '1']) // sidebar and mobile menu: only TCTA-CLM-2026-00002 is unanswered

    click(/^Claims$/)
    const card = screen.getByText('TCTA-CLM-2026-00002').closest('div.rounded-lg') as HTMLElement
    expect(within(card).getByText('New')).toBeInTheDocument()

    fireEvent.click(within(card).getByRole('button', { name: 'View' }))
    fireEvent.change(screen.getByPlaceholderText('Only TCTA staff see this.'), { target: { value: 'Called the warehouse.' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))

    await waitForElementToBeRemoved(() => screen.queryByRole('dialog'))
    expect(badges()).toEqual([])
    expect(screen.queryByText('New')).not.toBeInTheDocument()
  })

  it('filters by status or "needs reply" and searches by member, ID or description', () => {
    signInAs('ADMIN')
    render(<AdminDashboard />, { wrapper: Providers })
    click(/^Claims$/)
    const ids = () => screen.queryAllByText(/^TCTA-CLM-2026-\d+/).map(el => el.textContent?.slice(0, 19))

    expect(screen.getByRole('button', { name: 'All (3)' })).toHaveAttribute('aria-pressed', 'true')
    fireEvent.click(screen.getByRole('button', { name: 'Needs Reply (1)' }))
    expect(ids()).toEqual(['TCTA-CLM-2026-00002'])

    fireEvent.click(screen.getByRole('button', { name: 'In Progress (1)' }))
    expect(ids()).toEqual(['TCTA-CLM-2026-00003'])

    fireEvent.click(screen.getByRole('button', { name: 'All (3)' }))
    fireEvent.change(screen.getByRole('searchbox', { name: 'Search claims' }), { target: { value: 'coastal' } })
    expect(ids()).toEqual(['TCTA-CLM-2026-00001'])

    fireEvent.change(screen.getByRole('searchbox', { name: 'Search claims' }), { target: { value: 'no such claim' } })
    expect(screen.getByText('No claims match.')).toBeInTheDocument()
  })

  it('filters by the date a claim was lodged, with the counts following the dates', () => {
    signInAs('ADMIN')
    render(<AdminDashboard />, { wrapper: Providers })
    click(/^Claims$/)
    const ids = () => screen.queryAllByText(/^TCTA-CLM-2026-\d+/).map(el => el.textContent?.slice(0, 19))

    // Sample claims were lodged on 15, 18 and 20 September.
    fireEvent.change(screen.getByLabelText('Lodged from'), { target: { value: '2026-09-16' } })
    expect(ids()).toEqual(['TCTA-CLM-2026-00002', 'TCTA-CLM-2026-00001'])
    expect(screen.getByRole('button', { name: 'All (2)' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'In Progress (0)' })).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('Lodged to'), { target: { value: '2026-09-18' } })
    expect(ids()).toEqual(['TCTA-CLM-2026-00002'])

    click('Clear dates')
    expect(ids()).toHaveLength(3)
    expect(screen.queryByRole('button', { name: 'Clear dates' })).not.toBeInTheDocument()
  })

  it('shows evidence and member replies in the claim history', async () => {
    signInAs('ADMIN')
    render(<AdminDashboard />, { wrapper: Providers })
    click(/^Claims$/)
    click('View', 2)

    const dialog = screen.getByRole('dialog', { name: 'Claim TCTA-CLM-2026-00001' })
    expect(within(dialog).getByText('Evidence')).toBeInTheDocument()
    const lodged = within(await openHistory()).getByText('Claim lodged').closest('li') as HTMLElement
    expect(within(lodged).getByRole('button', { name: /grading-report\.pdf/ })).toBeInTheDocument()
  })
})

describe('mergeById / upsertById', () => {
  it('applies changes in place and puts new items first', () => {
    const loaded = [{ id: 'b', v: 1 }, { id: 'a', v: 1 }]
    let changes = upsertById([] as typeof loaded, { id: 'c', v: 1 })
    changes = upsertById(changes, { id: 'a', v: 2 })
    changes = upsertById(changes, { id: 'c', v: 2 })

    expect(mergeById(loaded, changes)).toEqual([{ id: 'c', v: 2 }, { id: 'b', v: 1 }, { id: 'a', v: 2 }])
  })
})
