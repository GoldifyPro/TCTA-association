import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { Providers, signInAs } from '../tests/providers'
import TradersSection from '../pages/admin-dashboard/sections/TradersSection'
import Loaded from '../components/Loaded'
import { RESOURCES } from './resources'
import { login } from './auth'
import { submitApplication } from './applications'

vi.mock('../config', () => ({ MOCKS_DISABLED: true, isLive: () => true, API_BASE_URL: 'http://api.test' }))

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })

let fetchMock: ReturnType<typeof vi.fn>

beforeEach(() => {
  fetchMock = vi.fn()
  vi.stubGlobal('fetch', fetchMock)
  signInAs('ADMIN')
})

afterEach(() => vi.unstubAllGlobals())

// Registered Traders as the admin dashboard loads it.
const Traders = () => (
  <Loaded resource={RESOURCES.traders}>{items => <TradersSection members={items} onUpdate={() => {}} onViewClaims={() => {}} />}</Loaded>
)

describe('backend mode', () => {
  it('loads a section from the API, showing a loading state first', async () => {
    fetchMock.mockResolvedValueOnce(json([
      { member_id: 'TCTA-MEM-2026-00099', business_name: 'Api Traders Ltd', contact_person: 'Asha', phone: '+255 700 000 000', location: 'Mtwara', status: 'ACTIVE', join_date: '2026-02-03' },
    ]))

    render(<Traders />, { wrapper: Providers })

    expect(screen.getByRole('status')).toHaveTextContent('Loading')
    expect(await screen.findByText('Api Traders Ltd')).toBeInTheDocument()
    expect(screen.getByText('03 Feb 2026')).toBeInTheDocument()
    expect(String(fetchMock.mock.calls[0][0])).toBe('http://api.test/api/traders/')
  })

  it('shows the error and retries on request', async () => {
    fetchMock
      .mockResolvedValueOnce(json({ detail: 'Server unavailable' }, 503))
      .mockResolvedValueOnce(json([]))

    render(<Traders />, { wrapper: Providers })

    expect(await screen.findByRole('alert')).toHaveTextContent('Server unavailable')
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByText('Registered Traders')).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it('submits the registration as multipart form data without a JSON content type', async () => {
    fetchMock.mockResolvedValueOnce(json({ id: 'APP-1' }, 201))
    const file = new File(['x'], 'cert.pdf', { type: 'application/pdf' })

    await submitApplication({
      companyName: 'A', brelaNumber: '', tinNumber: '', location: '', contactPhone: '', contactEmail: '',
      directors: [], docs: { cert: 'cert.pdf' }, files: { cert: file },
    })

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit]
    expect(url).toBe('http://api.test/api/traders/applications/')
    expect(init.body).toBeInstanceOf(FormData)
    expect((init.headers as Record<string, string>)['Content-Type']).toBeUndefined()
  })

  it('logs in against the backend and maps bad credentials to a friendly message', async () => {
    fetchMock
      .mockResolvedValueOnce(json({
        user: { email: 'a@b.tz', name: 'A', role: 'MEMBER' },
        access_token: 'acc',
        refresh_token: 'ref',
      }))
      .mockResolvedValueOnce(json({ detail: 'No active account found with the given credentials' }, 401))

    await expect(login('a@b.tz', 'pw')).resolves.toMatchObject({ accessToken: 'acc', user: { role: 'MEMBER' } })
    expect(String(fetchMock.mock.calls[0][0])).toBe('http://api.test/api/auth/login/')
    await expect(login('a@b.tz', 'wrong')).rejects.toThrow('Invalid email or password')
  })
})
