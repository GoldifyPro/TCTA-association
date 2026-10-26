import { afterEach, describe, expect, it } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import type { MemberProfile } from '../api/types'
import { formatDateLong, todayISO } from '../lib/format'
import { MOCK_MEMBER_PROFILE } from '../mocks/traders'
import { addDays, membershipStateOf, renewedUntil } from '../mocks/renewals'
import { Providers, signInAs } from '../tests/providers'
import AdminDashboard from './AdminDashboard'
import Dashboard from './Dashboard'
import { openHistory } from '../tests/history'

const click = (name: string | RegExp, index = 0) => fireEvent.click(screen.getAllByRole('button', { name })[index])

const original = { ...MOCK_MEMBER_PROFILE }
afterEach(() => Object.assign(MOCK_MEMBER_PROFILE, original))

/** The demo member's membership ends `days` from today (negative: ended that long ago). */
function membershipEndsIn(days: number): MemberProfile {
  const validUntil = addDays(todayISO(), days)
  return Object.assign(MOCK_MEMBER_PROFILE, {
    validUntil,
    membershipState: membershipStateOf(validUntil),
    renewalOpensOn: addDays(validUntil, -60),
    accessUntil: addDays(validUntil, 30),
  })
}

describe('renewing as a member', () => {
  it('reminds the member once renewal opens and takes them to Payments', () => {
    const profile = membershipEndsIn(20)
    signInAs('MEMBER')
    render(<Dashboard />, { wrapper: Providers })

    expect(screen.getByRole('status')).toHaveTextContent(`Your membership ends on ${formatDateLong(profile.validUntil)}. Renew now`)
    click('Renew Membership')
    expect(screen.getByText('Membership Renewal')).toBeInTheDocument()
    expect(screen.getByText('Renewal open')).toBeInTheDocument()
    expect(screen.getByText(/as the payment reference/)).toHaveTextContent(profile.memberId)
  })

  it('uploads the annual fee receipt, which then waits for TCTA', async () => {
    membershipEndsIn(20)
    signInAs('MEMBER')
    render(<Dashboard />, { wrapper: Providers })
    click('Renew Membership')

    fireEvent.change(screen.getByPlaceholderText(/CRDB-778812/), { target: { value: 'QK7H2M9XPL' } })
    fireEvent.change(screen.getByPlaceholderText('1000000'), { target: { value: '1,000,000' } })
    fireEvent.change(screen.getByLabelText('Receipt file'), { target: { files: [new File(['x'], 'mpesa.jpg', { type: 'image/jpeg' })] } })
    click('Upload Receipt')

    expect(await screen.findByText(/TCTA is checking your receipt/)).toBeInTheDocument()
    expect(screen.getByText('Waiting for confirmation')).toBeInTheDocument()
    expect(screen.queryByText('Upload Payment Receipt')).not.toBeInTheDocument()
  })

  it('keeps full access during the grace period', () => {
    const profile = membershipEndsIn(-5)
    signInAs('MEMBER')
    render(<Dashboard />, { wrapper: Providers })
    expect(screen.getByRole('status')).toHaveTextContent(`Renew by ${formatDateLong(profile.accessUntil)}`)
    expect(screen.queryByText('Renew to open this page')).not.toBeInTheDocument()
  })

  it('opens only Payments and Account once the membership has lapsed', () => {
    membershipEndsIn(-40)
    signInAs('MEMBER')
    render(<Dashboard />, { wrapper: Providers })

    expect(screen.getByRole('status')).toHaveTextContent('only Payments and Account are open')
    expect(screen.getByText('Renew to open this page')).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Ongoing Auctions' })).not.toBeInTheDocument()

    click('Go to Payments')
    expect(screen.getByText('Membership Renewal')).toBeInTheDocument()
    expect(screen.queryByText('Renew to open this page')).not.toBeInTheDocument()
  })

  it('shows nothing extra while the membership is current', () => {
    membershipEndsIn(200)
    signInAs('MEMBER')
    render(<Dashboard />, { wrapper: Providers })
    expect(screen.queryByText(/Renew/)).not.toBeInTheDocument()
  })
})

describe('renewals for admins', () => {
  it('lists members waiting and confirms the receipt, adding a year', async () => {
    signInAs('ADMIN')
    render(<AdminDashboard />, { wrapper: Providers })
    expect(within(screen.getAllByRole('button', { name: /^Registered Traders/ })[0]).getByText('1')).toBeInTheDocument()
    click(/^Registered Traders/)

    click(/^Renewal pending/)
    const row = screen.getByText('Southern Region Producers').closest('tr') as HTMLElement
    expect(within(row).getByText('Renewal pending')).toBeInTheDocument()
    expect(screen.getAllByRole('row')).toHaveLength(2) // heading + one member

    fireEvent.click(within(row).getByRole('button', { name: 'View' }))
    const dialog = await screen.findByRole('dialog')
    const receipts = within(dialog).getByRole('list', { name: 'Annual fee receipts' })
    fireEvent.click(within(receipts).getByRole('button', { name: 'Confirm Payment' }))

    expect(await within(receipts).findByText(/Confirmed/)).toBeInTheDocument()
    expect(within(dialog).getByLabelText('Valid until')).toHaveValue('2027-10-01')
    expect(await openHistory()).toHaveTextContent('Valid until: 31 Dec 2025 → 01 Oct 2027')
    expect(screen.getByRole('button', { name: /^Renewal pending \(0\)/ })).toBeInTheDocument()
  })

  it('records an annual fee paid at the office', async () => {
    signInAs('ADMIN')
    render(<AdminDashboard />, { wrapper: Providers })
    click(/^Registered Traders/)
    const row = screen.getByText('Premium Foods Inc').closest('tr') as HTMLElement
    fireEvent.click(within(row).getByRole('button', { name: 'View' }))
    const dialog = await screen.findByRole('dialog')

    fireEvent.click(within(dialog).getByRole('button', { name: 'Record office payment…' }))
    const save = within(dialog).getByRole('button', { name: 'Record Payment' })
    expect(save).toBeDisabled()
    fireEvent.change(within(dialog).getByLabelText('Reference'), { target: { value: 'CASH-0042' } })
    fireEvent.change(within(dialog).getByLabelText('Amount (TZS)'), { target: { value: '1000000' } })
    fireEvent.click(save)

    expect(await within(dialog).findByText('Paid at the office (no receipt attached)')).toBeInTheDocument()
    expect(within(dialog).getByLabelText('Valid until')).toHaveValue(renewedUntil('2026-12-31', todayISO()))
  })
})
