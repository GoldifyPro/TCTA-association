import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, within, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import App from '../App'
import { Providers, signInAs } from '../tests/providers'
import AdminDashboard from './AdminDashboard'
import { mockApplicationSummaries } from '../mocks/applications'
import { backFromHistory, openHistory } from '../tests/history'

const click = (name: string | RegExp, index = 0) => fireEvent.click(screen.getAllByRole('button', { name })[index])
const fillTextboxes = (values: string[]) =>
  screen.getAllByRole('textbox').forEach((box, i) => fireEvent.change(box, { target: { value: values[i] ?? '' } }))

/** Opens a page through the app and waits for it: some pages load on demand. */
async function renderAt(path: string) {
  const utils = render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )
  await waitFor(() => expect(screen.queryByTestId('page-loading')).not.toBeInTheDocument())
  return utils
}

describe('applying for membership', () => {
  it('submits the registration form and shows the real application number', async () => {
    const { container } = await renderAt('/register')
    fillTextboxes(['Mtwara Cashew Co', 'BRELA-9', 'TIN-9', 'Mtwara', '+255 700 000 009', 'apply@mtwara.co.tz'])
    click(/^Next: Directors/)
    fillTextboxes(['Asha Juma', '+255 700 000 010'])
    click(/^Next: Documents/)
    for (let i = 0; i < 4; i++) {
      click('Upload', 0)
      const input = container.querySelector('input[type="file"]') as HTMLInputElement
      fireEvent.change(input, { target: { files: [new File(['x'], `doc-${i}.pdf`, { type: 'application/pdf' })] } })
    }
    click(/^Next: Review/)
    click('Submit Application')

    expect(await screen.findByText('Application Submitted Successfully')).toBeInTheDocument()
    expect(screen.getAllByText(/^TCTA-APP-2026-000\d\d$/)[0]).toBeInTheDocument()
    expect(screen.getByText('Under Review')).toBeInTheDocument()
  })

  it('lets an applicant come back and check their status with email and application number', async () => {
    await renderAt('/application-status')
    expect(screen.getByRole('heading', { name: 'Check Your Application' })).toBeInTheDocument()

    fireEvent.change(screen.getByPlaceholderText('company@email.com'), { target: { value: 'wrong@email.tz' } })
    fireEvent.change(screen.getByPlaceholderText('TCTA-APP-2026-00001'), { target: { value: 'TCTA-APP-2026-00026' } })
    click('Check Status')
    expect(await screen.findByRole('alert')).toHaveTextContent('No application matches those details.')

    fireEvent.change(screen.getByPlaceholderText('company@email.com'), { target: { value: 'INFO@coastal.co.tz' } })
    click('Check Status')

    expect(await screen.findByText('Application Approved')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Continue to Payment →' })).toBeInTheDocument()
  })

  it('accepts the TIN number instead of a forgotten application number', async () => {
    await renderAt('/application-status')
    fireEvent.change(screen.getByPlaceholderText('company@email.com'), { target: { value: 'info@coastal.co.tz' } })

    click('Check Status')
    expect(screen.getByRole('alert')).toHaveTextContent('Enter your application number or your TIN number.')

    fireEvent.change(screen.getByPlaceholderText('e.g. 117-302-664'), { target: { value: '117 302 664' } })
    click('Check Status')

    expect(await screen.findByText('TCTA-APP-2026-00026')).toBeInTheDocument()
  })
})

describe('admin document verification', () => {
  function openApplication(company: string) {
    signInAs('ADMIN')
    render(<AdminDashboard />, { wrapper: Providers })
    click(/^Membership Applications/)
    const card = screen.getByText(company).closest('article') as HTMLElement
    fireEvent.click(within(card).getByRole('button', { name: /Review|View/ }))
    return screen.findByRole('dialog')
  }

  it('shows how many applications wait for review on the menu', () => {
    signInAs('ADMIN')
    render(<AdminDashboard />, { wrapper: Providers })
    const menuItem = screen.getAllByRole('button', { name: /^Membership Applications/ })[0]
    // The sample data is shared within this file, so count what is waiting rather than assume.
    const waiting = mockApplicationSummaries().filter(a => a.status === 'SUBMITTED').length
    expect(waiting).toBeGreaterThan(0)
    expect(within(menuItem).getByTestId('count-badge')).toHaveTextContent(String(waiting))
  })

  it('views each document, ticks it there, and approves once all four are checked', async () => {
    URL.createObjectURL = vi.fn(() => 'blob:document')
    URL.revokeObjectURL = vi.fn()
    let dialog = await openApplication('Premium Foods Inc')
    expect(within(dialog).getByRole('button', { name: 'Approve' })).toBeDisabled()
    expect(screen.getByText('Check every required document to approve.')).toBeInTheDocument()
    expect(within(dialog).getByText('Same file as Business License')).toBeInTheDocument()

    fireEvent.click(within(dialog).getByRole('button', { name: 'View Certificate of Registration' }))
    const viewer = await screen.findByRole('dialog', { name: 'Certificate of Registration' })
    expect(within(viewer).getByText('Same file as Business License')).toBeInTheDocument()
    expect(within(viewer).getByText(/^1 of \d+$/)).toBeInTheDocument()
    for (let i = 0; i < 4; i++) {
      fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Mark checked' }))
      await within(screen.getByRole('dialog')).findByRole('button', { name: 'Uncheck' })
      if (i < 3) fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Next' }))
    }
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Close' }))

    dialog = await screen.findByRole('dialog', { name: /^Application/ })
    expect(within(dialog).getByText(/^4 of 4 checked by /)).toBeInTheDocument()
    expect(within(dialog).queryByText(/^Checked by/)).not.toBeInTheDocument()
    fireEvent.click(within(dialog).getByRole('button', { name: 'Approve' }))

    expect(await within(dialog).findByText(/^Awaiting Payment · submitted/)).toBeInTheDocument()
    expect(await openHistory()).toHaveTextContent('Approved, awaiting payment')
    await backFromHistory()
    click('Close')
    const card = screen.getByText('Premium Foods Inc').closest('article') as HTMLElement
    expect(card).toHaveTextContent('Awaiting Payment')
  })

  it('finds applications by name, number, email or TIN', () => {
    signInAs('ADMIN')
    render(<AdminDashboard />, { wrapper: Providers })
    click(/^Membership Applications/)
    const search = screen.getByRole('searchbox', { name: 'Search applications' })

    fireEvent.change(search, { target: { value: '109-876' } })
    expect(screen.getByText('Global Traders Ltd')).toBeInTheDocument()
    expect(screen.queryByText('Premium Foods Inc')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /^All \(1\)/ })).toBeInTheDocument()

    fireEvent.change(search, { target: { value: 'INFO@PREMIUMFOODS' } })
    expect(screen.getByText('Premium Foods Inc')).toBeInTheDocument()

    fireEvent.change(search, { target: { value: 'nobody here' } })
    expect(screen.getByText('No applications match "nobody here".')).toBeInTheDocument()
  })

  it('shows the member ID and membership start on an activated application', () => {
    signInAs('ADMIN')
    render(<AdminDashboard />, { wrapper: Providers })
    click(/^Membership Applications/)
    const card = screen.getByText('Global Traders Ltd').closest('article') as HTMLElement
    expect(within(card).getByText('TCTA-MEM-2026-00023')).toBeInTheDocument()
    expect(within(card).getByText('15 Sep 2026')).toBeInTheDocument()
    expect(within(card).getByRole('button', { name: 'View' })).toBeInTheDocument()
  })

  it('rejects with a reason the applicant will see', async () => {
    const dialog = await openApplication('Coastal Cashew Traders')

    fireEvent.click(within(dialog).getByRole('button', { name: 'Reject…' }))
    const reject = within(dialog).getByRole('button', { name: 'Reject Application' })
    expect(reject).toBeDisabled()
    fireEvent.change(within(dialog).getByPlaceholderText(/TIN certificate is unreadable/), { target: { value: 'Payment not received in 30 days.' } })
    fireEvent.click(reject)

    expect(await within(dialog).findByText('Rejected: Payment not received in 30 days.')).toBeInTheDocument()
  })

  it('filters applications by status', () => {
    signInAs('ADMIN')
    render(<AdminDashboard />, { wrapper: Providers })
    click(/^Membership Applications/)

    fireEvent.click(screen.getByRole('button', { name: /^Activated \(/ }))

    expect(screen.getByText('Global Traders Ltd')).toBeInTheDocument()
    expect(screen.queryByText('Premium Foods Inc')).not.toBeInTheDocument()
  })
})
