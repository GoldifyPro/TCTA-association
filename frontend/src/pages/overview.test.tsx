import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Providers, signInAs } from '../tests/providers'
import { MOCK_CLAIMS, MOCK_TRADERS, mockApplicationSummaries } from '../mocks'
import { MemoryRouter } from 'react-router'
import AdminDashboard from './AdminDashboard'
import Home from './Home'
import Membership from './Membership'
import { mockPaymentSettings } from '../mocks'
import { formatNumber } from '../lib/format'

function card(label: string) {
  return screen.getByText(label).nextElementSibling?.textContent
}

describe('admin overview', () => {
  it('counts members, today’s auctions, open claims and applications to review', () => {
    signInAs('ADMIN')
    render(<AdminDashboard />, { wrapper: Providers })

    expect(card('Total Members')).toBe(String(MOCK_TRADERS.filter(t => t.status === 'ACTIVE').length))
    expect(card('Active Auctions')).toBe('1')
    expect(card('Pending Claims')).toBe(String(MOCK_CLAIMS.filter(c => c.status !== 'RESOLVED').length))
    expect(card('New Applications')).toBe(String(mockApplicationSummaries().filter(a => a.status === 'SUBMITTED').length))

    expect(screen.getByText('Connected')).toBeInTheDocument()
    expect(screen.getByText('Running')).toBeInTheDocument()
    expect(screen.getByText('Not set up yet')).toBeInTheDocument()
  })
})

describe('public website statistics', () => {
  it('shows active members, countries reached and issues resolved on the Home page', () => {
    render(<MemoryRouter><Home /></MemoryRouter>)
    expect(screen.getByText('Active Members').previousElementSibling).toHaveTextContent('1,245')
    expect(screen.getByText('Countries Reached').previousElementSibling).toHaveTextContent('32')
    expect(screen.getByText('Issues Resolved').previousElementSibling).toHaveTextContent('2,847')
  })
})

describe('membership fees on the public pages', () => {
  it('come from Admin › Settings, like the Payment page', () => {
    const { registrationFee, annualFee, joiningTotal } = mockPaymentSettings()
    const { unmount } = render(<MemoryRouter><Home /></MemoryRouter>)
    expect(screen.getByText(`TZS ${formatNumber(joiningTotal)}`)).toBeInTheDocument()
    unmount()

    render(<MemoryRouter><Membership /></MemoryRouter>)
    for (const fee of [registrationFee, annualFee, joiningTotal]) {
      expect(screen.getByText(formatNumber(fee), { exact: false })).toBeInTheDocument()
    }
  })
})
