import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen, within, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import App from '../App'
import { Providers, signInAs } from '../tests/providers'
import AdminDashboard from './AdminDashboard'

// These tests run in order and share the sample data: the applicant pays, then the admin confirms.

const click = (name: string | RegExp, index = 0) => fireEvent.click(screen.getAllByRole('button', { name })[index])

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

async function openApprovedApplicationAsApplicant() {
  await renderAt('/application-status')
  fireEvent.change(screen.getByPlaceholderText('company@email.com'), { target: { value: 'info@coastal.co.tz' } })
  fireEvent.change(screen.getByPlaceholderText('TCTA-APP-2026-00001'), { target: { value: 'TCTA-APP-2026-00026' } })
  click('Check Status')
  fireEvent.click(await screen.findByRole('button', { name: 'Continue to Payment →' }))
}

describe('paying after approval', () => {
  it('sends visitors without an approved application to the status check first', async () => {
    await renderAt('/payment')
    expect(screen.getByText(/Payment opens once TCTA has approved your application/)).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: 'Check Application Status' })).toHaveLength(2) // the page's own, and the footer's
  })

  it('shows the fees, where to pay and the reference to use', async () => {
    await openApprovedApplicationAsApplicant()

    expect(await screen.findByText('Required Payments')).toBeInTheDocument()
    expect(screen.getByText('TZS 3,000,000')).toBeInTheDocument()
    expect(screen.getByText('0150 2233 4455 00')).toBeInTheDocument()
    expect(screen.getByText('M-Pesa: Lipa Namba 123456 (TCTA)')).toBeInTheDocument()
    expect(screen.getByText(/as the payment reference/)).toHaveTextContent('TCTA-APP-2026-00026')
  })

  it('uploads a receipt, which then waits for TCTA to confirm it', async () => {
    await openApprovedApplicationAsApplicant()
    await screen.findByText('Upload Payment Receipt')

    click('Upload Receipt')
    expect(screen.getByRole('alert')).toHaveTextContent('Fill in the payment method, reference, amount and date.')

    fireEvent.change(screen.getByPlaceholderText(/CRDB-778812/), { target: { value: 'CRDB-778812' } })
    fireEvent.change(screen.getByPlaceholderText('3000000'), { target: { value: '3,000,000' } })
    click('Upload Receipt')
    expect(screen.getByRole('alert')).toHaveTextContent('Attach a photo or PDF of the receipt.')

    fireEvent.change(screen.getByLabelText('Receipt file'), { target: { files: [new File(['x'], 'slip.jpg', { type: 'image/jpeg' })] } })
    click('Upload Receipt')

    expect(await screen.findByText('Your Receipts')).toBeInTheDocument()
    expect(screen.getByText('Waiting for confirmation')).toBeInTheDocument()
    expect(screen.getByText(/TZS 3,000,000 waiting for confirmation/)).toBeInTheDocument()
  })
})

describe('admin confirming the payment', () => {
  async function openApplication() {
    signInAs('ADMIN')
    render(<AdminDashboard />, { wrapper: Providers })
    click(/^Document Verification/)
    fireEvent.click(screen.getByRole('button', { name: /^Payment to Confirm \(1\)/ }))
    const card = screen.getByText('Coastal Cashew Traders').closest('div.rounded-lg') as HTMLElement
    fireEvent.click(within(card).getByRole('button', { name: 'View' }))
    return screen.findByRole('dialog')
  }

  it('confirms the receipt, then activates the membership and shows the temporary password once', async () => {
    const dialog = await openApplication()
    expect(within(dialog).getByText('Payment (TZS 0 of TZS 3,000,000 confirmed)')).toBeInTheDocument()
    const activate = within(dialog).getByRole('button', { name: 'Activate Membership' })
    expect(activate).toBeDisabled()

    fireEvent.click(within(dialog).getByRole('button', { name: 'Confirm Payment' }))
    expect(await within(dialog).findByText('Payment (TZS 3,000,000 of TZS 3,000,000 confirmed)')).toBeInTheDocument()
    fireEvent.click(within(dialog).getByRole('button', { name: 'Activate Membership' }))

    const result = await within(dialog).findByRole('status')
    expect(result).toHaveTextContent(/Membership activated: TCTA-MEM-2026-\d+/)
    expect(result).toHaveTextContent('Demo-Pass-2026')
    expect(within(dialog).queryByRole('button', { name: 'Activate Membership' })).not.toBeInTheDocument()
  })

  it('lets the admin edit the fees and account details in Settings', async () => {
    signInAs('ADMIN')
    render(<AdminDashboard />, { wrapper: Providers })
    click(/^Settings$/)

    const card = screen.getByRole('heading', { name: 'Payment Details' }).closest('div.rounded-xl') as HTMLElement
    fireEvent.click(await within(card).findByRole('button', { name: 'Edit' }))
    fireEvent.change(screen.getByLabelText('Account number'), { target: { value: '0150 9999 0000 11' } })
    fireEvent.change(screen.getByLabelText('Annual membership fee (TZS)'), { target: { value: '1,200,000' } })
    click('Save')

    expect(await screen.findByText(/0150 9999 0000 11/)).toBeInTheDocument()
    expect(screen.getByText('TZS 1,200,000')).toBeInTheDocument()
  })
})
