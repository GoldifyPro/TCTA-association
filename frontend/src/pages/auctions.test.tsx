import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import AdminDashboard from './AdminDashboard'
import { Providers, signInAs } from '../tests/providers'
import Dashboard from './Dashboard'

const click = (name: string | RegExp, index = 0) => fireEvent.click(screen.getAllByRole('button', { name })[index])

function openMemberSection(name: string) {
  signInAs('MEMBER')
  render(<Dashboard />, { wrapper: Providers })
  // Auction screens sit inside the sidebar's Auctions group.
  if (/Auction/.test(name)) click(/^Auctions/)
  click(new RegExp(`^${name}$`))
}

const rowOf = (text: string) => screen.getByText(text).closest('tr') as HTMLElement

describe('auction screens', () => {
  it('lists scheduled auctions with their ID, union and venue', () => {
    openMemberSection('Upcoming Auctions')
    const row = rowOf('TANECU #5')
    expect(within(row).getByText('TANECU LTD')).toBeInTheDocument()
    expect(within(row).getByText('Mchichira, Tandahimba')).toBeInTheDocument()
  })

  it('shows today’s auctions and those waiting for results, without live bids', () => {
    openMemberSection('Ongoing Auctions')
    const today = screen.getByText('Auction ID: TMX-TANECU-RCN-CAT.004').parentElement as HTMLElement
    expect(within(today).getByText('Today on TMX')).toBeInTheDocument()
    expect(within(today).getByText('3,200 MT')).toBeInTheDocument()
    expect(within(today).getByRole('button', { name: 'View Catalogue' })).toBeEnabled()

    const pending = screen.getByText('Auction ID: MAMCU #4').parentElement as HTMLElement
    expect(within(pending).getByText('Results pending')).toBeInTheDocument()
    expect(within(pending).getByRole('button', { name: 'Catalogue not available yet' })).toBeDisabled()

    expect(screen.queryByText(/Current Bid|Place Bid|Time Left/)).not.toBeInTheDocument()
  })

  it('searches the auction history and filters it by result', () => {
    openMemberSection('Auction History')
    const rows = () => screen.queryAllByRole('row').length - 1 // without the heading row
    const all = rows()
    expect(screen.getByRole('button', { name: `All (${all})` })).toHaveAttribute('aria-pressed', 'true')

    fireEvent.change(screen.getByRole('searchbox', { name: 'Search auctions' }), { target: { value: 'tanecu' } })
    expect(rows()).toBeGreaterThan(0)
    expect(rows()).toBeLessThan(all)
    expect(screen.queryAllByText(/LTD$/).every(cell => cell.textContent === 'TANECU LTD')).toBe(true)

    fireEvent.change(screen.getByRole('searchbox', { name: 'Search auctions' }), { target: { value: 'no such union' } })
    expect(screen.getByText('No auctions match.')).toBeInTheDocument()
  })

  it('searches Quantity Sold and totals what is shown', () => {
    openMemberSection('Quantity Sold')
    expect(screen.getByRole('status')).toHaveTextContent(/^All \d+ sales: .+ MT sold · TZS .+ · average .+ TZS\/kg$/)

    fireEvent.change(screen.getByRole('searchbox', { name: 'Search sales' }), { target: { value: 'tanecu' } })
    expect(screen.getByRole('status')).toHaveTextContent(/^\d+ matching sales?: /)
    expect(screen.queryAllByText(/LTD$/).every(cell => cell.textContent === 'TANECU LTD')).toBe(true)

    fireEvent.change(screen.getByRole('searchbox', { name: 'Search sales' }), { target: { value: 'no such union' } })
    expect(screen.getByRole('status')).toHaveTextContent('No sales match.')
  })

  it('opens a catalogue and a timetable in the page, not in a new tab', async () => {
    const newTab = vi.spyOn(window, 'open')
    URL.createObjectURL = vi.fn(() => 'blob:file')
    URL.revokeObjectURL = vi.fn()
    openMemberSection('Ongoing Auctions')
    click('View Catalogue')
    const viewer = screen.getByRole('dialog', { name: 'Sales Catalogue' })
    expect(within(viewer).getByText('TANECU LTD · TMX-TANECU-RCN-CAT.004')).toBeInTheDocument()
    expect(await within(viewer).findAllByRole('button', { name: 'Download' })).not.toHaveLength(0)
    fireEvent.click(within(viewer).getByRole('button', { name: 'Close' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    click('Upcoming Auctions')
    click('View')
    expect(screen.getByRole('dialog', { name: 'TANECU auction timetable' })).toBeInTheDocument()
    expect(newTab).not.toHaveBeenCalled()
  })

  it('shows the highest, lowest and average price of each result', () => {
    openMemberSection('Auction History')
    const sold = rowOf('TANECU #3')
    expect(within(sold).getByText('2,850 MT')).toBeInTheDocument()
    expect(within(sold).getByText('3,150 TZS/kg')).toBeInTheDocument()
    expect(within(sold).getByText('2,600 TZS/kg')).toBeInTheDocument()
    expect(within(sold).getByText('2,900 TZS/kg')).toBeInTheDocument()
    expect(within(sold).getByText('Sold')).toBeInTheDocument()

    const unsold = rowOf('RUNALI #3')
    expect(within(unsold).getByText('Not sold')).toBeInTheDocument()
    expect(within(rowOf('CORECU #2')).getByText('Cancelled')).toBeInTheDocument()
  })

  it('works out Quantity Sold from the sold auctions', () => {
    openMemberSection('Quantity Sold')
    const row = rowOf('TANECU LTD')
    expect(within(row).getByText('8,265,000,000')).toBeInTheDocument()
    expect(within(row).getByText('150')).toBeInTheDocument()
    expect(screen.queryByText('RUNALI LTD')).not.toBeInTheDocument()
  })
})

// These run after the member tests above and change the shared sample data.
describe('admins scheduling auctions and entering results', () => {
  function openAdminSection(name: string) {
    signInAs('ADMIN')
    render(<AdminDashboard />, { wrapper: Providers })
    click(/^Auctions/)
    click(new RegExp(`^${name}$`))
  }

  const closed = () => waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())

  it('schedules an auction, which appears in Upcoming', async () => {
    openAdminSection('Upcoming Auctions')
    click('+ Add Auction')
    const dialog = screen.getByRole('dialog', { name: 'Add Auction' })
    const add = within(dialog).getByRole('button', { name: 'Add Auction' })
    expect(add).toBeDisabled()

    fireEvent.change(within(dialog).getByLabelText('Union (required)'), { target: { value: '9' } })
    fireEvent.change(within(dialog).getByLabelText('Date (required)'), { target: { value: '2099-11-10' } })
    fireEvent.change(within(dialog).getByLabelText('Auction number this season'), { target: { value: '1' } })
    fireEvent.change(within(dialog).getByLabelText('Venue'), { target: { value: 'Morogoro town' } })
    expect(within(dialog).getByLabelText('Status')).toHaveTextContent('Scheduled')
    expect(within(dialog).queryByRole('option', { name: 'Sold' })).not.toBeInTheDocument()
    fireEvent.click(add)
    await closed()

    expect(within(rowOf('MOFACU #1')).getByText('Morogoro town')).toBeInTheDocument()
  })

  it('enters results, checking the prices, and the auction moves to History', async () => {
    openAdminSection('Ongoing Auctions')
    const card = screen.getByText('Auction ID: MAMCU #4').parentElement as HTMLElement
    fireEvent.click(within(card).getByRole('button', { name: 'Enter Results' }))
    const dialog = screen.getByRole('dialog', { name: 'Enter Results: MAMCU #4' })
    expect(within(dialog).getByLabelText('Status')).toHaveValue('SOLD')

    fireEvent.change(within(dialog).getByLabelText('Tonnes sold'), { target: { value: '4200.5' } })
    fireEvent.change(within(dialog).getByLabelText('Highest price (TZS/kg)'), { target: { value: '3,000' } })
    fireEvent.change(within(dialog).getByLabelText('Lowest price (TZS/kg)'), { target: { value: '2500' } })
    fireEvent.change(within(dialog).getByLabelText('Average price (TZS/kg)'), { target: { value: '3100' } })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Save' }))
    expect(await within(dialog).findByRole('alert')).toHaveTextContent('The average price must be between the lowest and highest prices.')

    fireEvent.change(within(dialog).getByLabelText('Average price (TZS/kg)'), { target: { value: '2750' } })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Save' }))
    await closed()
    expect(screen.queryByText('Auction ID: MAMCU #4')).not.toBeInTheDocument()

    click(/^Auction History$/)
    const row = rowOf('MAMCU #4')
    expect(within(row).getByText('4,200.5 MT')).toBeInTheDocument()
    expect(within(row).getByText('2,750 TZS/kg')).toBeInTheDocument()
  })

  it('deletes a scheduled auction but not one with results', async () => {
    openAdminSection('Upcoming Auctions')
    fireEvent.click(within(rowOf('CORECU #3')).getByRole('button', { name: 'Edit CORECU #3' }))
    click('Delete auction…')
    click('Delete')
    await closed()
    expect(screen.queryByText('CORECU #3')).not.toBeInTheDocument()

    click(/^Auction History$/)
    fireEvent.click(within(rowOf('TANECU #3')).getByRole('button', { name: 'Edit TANECU #3' }))
    expect(screen.queryByRole('button', { name: 'Delete auction…' })).not.toBeInTheDocument()
  })
})

describe('uploading timetables', () => {
  function openAdminUpcoming() {
    signInAs('ADMIN')
    render(<AdminDashboard />, { wrapper: Providers })
    click(/^Auctions/)
    click(/^Upcoming Auctions$/)
  }

  it('previews an uploaded file row by row, then adds the ready auctions', async () => {
    openAdminUpcoming()
    click('Import from Excel')
    const dialog = screen.getByRole('dialog', { name: 'Import from Excel' })
    expect(within(dialog).getByRole('button', { name: 'Check File' })).toBeDisabled()

    const file = new File(['Union,Date'], 'ratiba.xlsx')
    fireEvent.change(within(dialog).getByLabelText('Timetable file'), { target: { files: [file] } })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Check File' }))

    expect(await within(dialog).findByText('Union "TANECO" not found. Did you mean TANECU?')).toBeInTheDocument()
    expect(within(dialog).getByText('2 of 3 rows ready. Rows with problems are left out; fix them in the file and upload it again to add them.')).toBeInTheDocument()
    fireEvent.click(within(dialog).getByRole('button', { name: 'Add 2 Auctions' }))

    expect(await within(dialog).findByRole('status')).toHaveTextContent('2 auctions added to Upcoming Auctions. 1 row left out')
    fireEvent.click(within(dialog).getByRole('button', { name: 'Close' }))
    expect(screen.getByText('TANECU #6')).toBeInTheDocument()
    expect(screen.getByText('MAMCU #6')).toBeInTheDocument()
  })

  it('lets admins add timetable documents that members can open', async () => {
    openAdminUpcoming()
    click('+ Attach Document')
    fireEvent.change(screen.getByPlaceholderText('e.g. TANECU auction timetable'), { target: { value: 'RUNALI ratiba 2025/26' } })
    fireEvent.change(screen.getByLabelText('Union'), { target: { value: '7' } })
    fireEvent.change(screen.getByTestId('file-input'), { target: { files: [new File(['%PDF'], 'ratiba.pdf', { type: 'application/pdf' })] } })
    click('Attach Document')
    expect(await screen.findByText('RUNALI ratiba 2025/26')).toBeInTheDocument()
  })

  it('shows members the timetables above Upcoming Auctions', () => {
    openMemberSection('Upcoming Auctions')
    expect(screen.getByRole('heading', { name: 'Timetables' })).toBeInTheDocument()
    expect(screen.getByText('TANECU auction timetable')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: '+ Attach Document' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /^Remove/ })).not.toBeInTheDocument()
  })
})
