import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError, apiList, apiRequest } from './client'
import { camelizeKeys, snakeizeKeys } from './case'
import { loadSession, saveSession, subscribeToSession } from '../auth/session'

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })

const session = {
  user: { email: 'member@example.com', name: 'Member', role: 'MEMBER' as const },
  accessToken: 'old-access',
  refreshToken: 'refresh-1',
}

let fetchMock: ReturnType<typeof vi.fn>

beforeEach(() => {
  fetchMock = vi.fn()
  vi.stubGlobal('fetch', fetchMock)
})

afterEach(() => {
  vi.unstubAllGlobals()
})

const requestOf = (call: number) => {
  const [url, init] = fetchMock.mock.calls[call] as [string, RequestInit]
  return { url, init, headers: init.headers as Record<string, string> }
}

describe('case conversion', () => {
  it('converts keys deeply in both directions', () => {
    expect(camelizeKeys({ member_id: 'x', items: [{ join_date: '2026-01-01' }] })).toEqual({ memberId: 'x', items: [{ joinDate: '2026-01-01' }] })
    expect(snakeizeKeys({ refreshToken: 'r', nested: { pricePerKg: 1 } })).toEqual({ refresh_token: 'r', nested: { price_per_kg: 1 } })
  })
})

describe('apiRequest', () => {
  it('sends JSON with snake_case keys and the access token, and camelizes the response', async () => {
    saveSession(session)
    fetchMock.mockResolvedValueOnce(json({ claim_id: 'C-1', submitted_at: '2026-09-20' }, 201))

    const result = await apiRequest('/claims/', { method: 'POST', body: { claimType: 'FRAUD' } })

    const { url, init, headers } = requestOf(0)
    expect(url).toBe('/api/claims/')
    expect(init.method).toBe('POST')
    expect(init.body).toBe(JSON.stringify({ claim_type: 'FRAUD' }))
    expect(headers.Authorization).toBe('Bearer old-access')
    expect(result).toEqual({ claimId: 'C-1', submittedAt: '2026-09-20' })
  })

  it('omits the token when auth is false', async () => {
    saveSession(session)
    fetchMock.mockResolvedValueOnce(json({}))
    await apiRequest('/auth/login/', { method: 'POST', body: {}, auth: false })
    expect(requestOf(0).headers.Authorization).toBeUndefined()
  })

  it('refreshes an expired access token once and retries the request', async () => {
    saveSession(session)
    fetchMock
      .mockResolvedValueOnce(json({ detail: 'Token expired' }, 401))
      .mockResolvedValueOnce(json({ access_token: 'new-access' }))
      .mockResolvedValueOnce(json([{ member_id: 'M-1' }]))

    const result = await apiRequest('/traders/')

    expect(requestOf(1).url).toBe('/api/auth/refresh/')
    expect(requestOf(1).init.body).toBe(JSON.stringify({ refresh_token: 'refresh-1' }))
    expect(requestOf(2).headers.Authorization).toBe('Bearer new-access')
    expect(result).toEqual([{ memberId: 'M-1' }])
    expect(loadSession()?.accessToken).toBe('new-access')
    expect(loadSession()?.refreshToken).toBe('refresh-1')
  })

  it('shares one refresh between concurrent requests', async () => {
    saveSession(session)
    fetchMock.mockImplementation(async (url: string, init: RequestInit) => {
      if (url.endsWith('/auth/refresh/')) return json({ access_token: 'new-access' })
      const auth = (init.headers as Record<string, string>).Authorization
      return auth === 'Bearer new-access' ? json([]) : json({}, 401)
    })

    await Promise.all([apiRequest('/traders/'), apiRequest('/unions/')])

    const refreshCalls = fetchMock.mock.calls.filter(([url]) => String(url).endsWith('/auth/refresh/'))
    expect(refreshCalls).toHaveLength(1)
  })

  it('signs the user out when the refresh token is rejected', async () => {
    saveSession(session)
    const listener = vi.fn()
    const unsubscribe = subscribeToSession(listener)
    fetchMock
      .mockResolvedValueOnce(json({}, 401))
      .mockResolvedValueOnce(json({ detail: 'Token is invalid' }, 401))

    await expect(apiRequest('/traders/')).rejects.toMatchObject({ status: 401 })
    expect(loadSession()).toBeNull()
    expect(listener).toHaveBeenLastCalledWith(null)
    unsubscribe()
  })

  it('turns DRF validation errors into an ApiError with field errors', async () => {
    fetchMock.mockResolvedValueOnce(json({ description: ['This field is required.'] }, 400))
    const error = await apiRequest('/claims/', { method: 'POST', body: {} }).catch((e: unknown) => e)
    expect(error).toBeInstanceOf(ApiError)
    expect(error).toMatchObject({ status: 400, message: 'This field is required.', fieldErrors: { description: ['This field is required.'] } })
  })

  it('uses the server detail message when present', async () => {
    fetchMock.mockResolvedValueOnce(json({ detail: 'You do not have permission to perform this action.' }, 403))
    await expect(apiRequest('/staff/')).rejects.toThrow('You do not have permission to perform this action.')
  })

  it('reports network failures in plain language', async () => {
    fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'))
    await expect(apiRequest('/traders/')).rejects.toMatchObject({ status: 0, message: expect.stringContaining('Unable to reach the server') })
  })

  it('handles empty 204 responses', async () => {
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 204 }))
    await expect(apiRequest('/auth/logout/', { method: 'POST' })).resolves.toBeNull()
  })
})

describe('apiList', () => {
  it('accepts plain arrays and paginated results', async () => {
    fetchMock.mockResolvedValueOnce(json([{ name: 'A' }])).mockResolvedValueOnce(json({ count: 1, results: [{ name: 'B' }] }))
    expect(await apiList('/unions/')).toEqual([{ name: 'A' }])
    expect(await apiList('/unions/')).toEqual([{ name: 'B' }])
  })
})
