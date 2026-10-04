import { afterEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { Providers, signInAs } from '../tests/providers'
import { saveSession } from '../auth/session'
import Dashboard from './Dashboard'
import AdminDashboard from './AdminDashboard'
import { MOCK_MEMBER_PROFILE } from '../mocks/traders'

const click = (name: string | RegExp, index = 0) => fireEvent.click(screen.getAllByRole('button', { name })[index])

afterEach(() => vi.restoreAllMocks())

function openMember(businessName: string) {
  signInAs('ADMIN')
  render(<AdminDashboard />, { wrapper: Providers })
  click(/^Registered Traders$/)
  const row = screen.getByText(businessName).closest('tr') as HTMLElement
  fireEvent.click(within(row).getByRole('button', { name: 'View' }))
  return screen.findByRole('dialog')
}

describe('admin member management', () => {
  it('edits a member, suspends them and records it in the history', async () => {
    const dialog = await openMember('Coastal Cashew Traders Ltd')
    const save = within(dialog).getByRole('button', { name: 'Save' })
    expect(save).toBeDisabled()

    fireEvent.change(within(dialog).getByLabelText('Phone'), { target: { value: '+255 700 111 222' } })
    fireEvent.change(within(dialog).getByLabelText('Status'), { target: { value: 'SUSPENDED' } })
    expect(within(dialog).getByText('A suspended member cannot sign in until reactivated.')).toBeInTheDocument()
    fireEvent.click(save)

    const history = await within(dialog).findByRole('list', { name: 'Member history' })
    expect(history).toHaveTextContent('TCTA Admin: Status: Active → Suspended')
    click('Close')
    const row = screen.getByText('Coastal Cashew Traders Ltd').closest('tr') as HTMLElement
    expect(row).toHaveTextContent('+255 700 111 222')
    expect(row).toHaveTextContent('SUSPENDED')
  })

  it('blocks a member only with a reason, after which the status is locked', async () => {
    const dialog = await openMember('East Coast Commodities')

    fireEvent.change(within(dialog).getByLabelText('Status'), { target: { value: 'BLOCKED' } })
    expect(within(dialog).getByText(/Blocking is final/)).toBeInTheDocument()
    const block = within(dialog).getByRole('button', { name: 'Block Member' })
    expect(block).toBeDisabled()

    fireEvent.change(within(dialog).getByLabelText(/Reason for blocking/), { target: { value: 'Forged grading certificates.' } })
    fireEvent.click(block)

    const history = await within(dialog).findByRole('list', { name: 'Member history' })
    expect(history).toHaveTextContent('Status: Active → Blocked')
    expect(history).toHaveTextContent('Reason: Forged grading certificates.')
    expect(within(dialog).getByLabelText('Status')).toBeDisabled()
    expect(within(dialog).getByText(/can't be changed from the dashboard/)).toBeInTheDocument()
  })

  it('marks active members whose membership has expired', () => {
    signInAs('ADMIN')
    render(<AdminDashboard />, { wrapper: Providers })
    click(/^Registered Traders$/)

    const expired = screen.getByText('Southern Region Producers').closest('tr') as HTMLElement
    expect(within(expired).getByText('Expired')).toBeInTheDocument()
    expect(screen.getAllByText('Expired')).toHaveLength(1)
  })

  it('extends membership to the end of next season', async () => {
    const dialog = await openMember('Global Traders Ltd')
    const nextSeasonEnd = `${new Date().getFullYear() + 1}-12-31`

    fireEvent.click(within(dialog).getByRole('button', { name: /^Extend to/ }))

    expect(within(dialog).getByLabelText('Valid until')).toHaveValue(nextSeasonEnd)
    expect(within(dialog).getByRole('button', { name: 'Save' })).toBeEnabled()
  })

  it('resets the password after confirming and shows the temporary password once', async () => {
    const dialog = await openMember('Premium Foods Inc')

    fireEvent.click(within(dialog).getByRole('button', { name: 'Reset password…' }))
    expect(within(dialog).getByText(/will stop working/)).toBeInTheDocument()
    fireEvent.click(within(dialog).getByRole('button', { name: 'Reset Password' }))

    expect(await within(dialog).findByText('Demo-Pass-2026')).toBeInTheDocument()
    expect(await within(dialog).findByText(/Password reset/)).toBeInTheDocument()
  })

  it('opens Claims searched for the member from "View claims"', async () => {
    const dialog = await openMember('Coastal Cashew Traders Ltd')
    expect(dialog).toHaveTextContent('Claims: 1 (1 open)')

    fireEvent.click(within(dialog).getByRole('button', { name: 'View claims' }))

    expect(screen.getByRole('searchbox', { name: 'Search claims' })).toHaveValue('TCTA-MEM-2026-00025')
    expect(screen.getByRole('button', { name: 'All (1)' })).toBeInTheDocument()
  })

  it('filters and searches the member list', () => {
    signInAs('ADMIN')
    render(<AdminDashboard />, { wrapper: Providers })
    click(/^Registered Traders$/)
    const rows = () => screen.getAllByRole('row').length - 1 // minus the header

    fireEvent.click(screen.getByRole('button', { name: 'Pending (1)' }))
    expect(rows()).toBe(1)
    expect(screen.getByText('Tanzanian Cashew Cooperative')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /^All/ }))
    fireEvent.change(screen.getByRole('searchbox', { name: 'Search members' }), { target: { value: 'lindi' } })
    expect(screen.getByRole('button', { name: 'All (3)' })).toBeInTheDocument()
  })

  it('exports the member list as a CSV file', async () => {
    URL.createObjectURL = vi.fn(() => 'blob:members')
    URL.revokeObjectURL = vi.fn()
    const clicked = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
    signInAs('ADMIN')
    render(<AdminDashboard />, { wrapper: Providers })
    click(/^Registered Traders$/)

    click('+ Export List')

    await vi.waitFor(() => expect(clicked).toHaveBeenCalled())
    expect((clicked.mock.instances[0] as unknown as HTMLAnchorElement).download).toMatch(/^tcta-members-\d{4}-\d{2}-\d{2}\.csv$/)
  })
})

describe('member passwords', () => {
  const signInWithTemporaryPassword = () =>
    saveSession({
      user: { email: 'member@example.com', name: 'Coastal Cashew Traders Ltd', role: 'MEMBER', mustChangePassword: true },
      accessToken: 'a',
      refreshToken: 'r',
    })

  const fill = (current: string, next: string, confirm = next) => {
    fireEvent.change(screen.getByLabelText('Current password'), { target: { value: current } })
    fireEvent.change(screen.getByLabelText('New password'), { target: { value: next } })
    fireEvent.change(screen.getByLabelText('Confirm new password'), { target: { value: confirm } })
  }

  it('asks a member with a temporary password to choose their own before the dashboard', async () => {
    signInWithTemporaryPassword()
    render(<Dashboard />, { wrapper: Providers })
    expect(screen.getByRole('heading', { name: 'Choose your password' })).toBeInTheDocument()

    fill('Temp-Pass-1', 'Mtwara-2027', 'Mtwara-2028')
    click('Save and Continue')
    expect(screen.getByRole('alert')).toHaveTextContent('The new passwords do not match.')

    fill('Temp-Pass-1', 'Mtwara-2027')
    click('Save and Continue')

    expect(await screen.findByRole('heading', { name: 'Ongoing Auctions' })).toBeInTheDocument()
  })

  it('tells a member when their membership has expired', () => {
    const validUntil = MOCK_MEMBER_PROFILE.validUntil
    MOCK_MEMBER_PROFILE.validUntil = '2025-12-31'
    try {
      signInAs('MEMBER')
      render(<Dashboard />, { wrapper: Providers })
      expect(screen.getByRole('status')).toHaveTextContent('Your membership expired on 31 December 2025. Please contact TCTA to renew.')
    } finally {
      MOCK_MEMBER_PROFILE.validUntil = validUntil
    }
  })

  it('lets a member change their password from the Account page', async () => {
    signInAs('MEMBER')
    render(<Dashboard />, { wrapper: Providers })
    click(/^Profile/)
    click('Account')

    fill('old-password', 'short')
    click('Change Password')
    expect(await screen.findByRole('alert')).toHaveTextContent('at least 8 characters')

    fill('old-password', 'Mtwara-2027')
    click('Change Password')
    expect(await screen.findByRole('status')).toHaveTextContent('Your password has been changed.')
  })
})
