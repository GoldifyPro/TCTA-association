import { API_BASE_URL } from '../config'
import { clearSession, getAccessToken, loadSession, setAccessToken } from '../auth/session'
import { camelizeKeys, snakeizeKeys } from './case'

export class ApiError extends Error {
  readonly status: number
  readonly fieldErrors: Record<string, string[]>

  constructor(message: string, status: number, fieldErrors: Record<string, string[]> = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.fieldErrors = fieldErrors
  }
}

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  body?: unknown
  /** Attach the access token and refresh it on 401. Default true. */
  auth?: boolean
  signal?: AbortSignal
}

async function send(path: string, { method = 'GET', body, signal }: RequestOptions, token?: string | null) {
  const isForm = body instanceof FormData
  const headers: Record<string, string> = { Accept: 'application/json' }
  // FormData sets its own multipart Content-Type with the boundary.
  if (body !== undefined && !isForm) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`
  // Sign-in calls carry the httpOnly refresh cookie, and the header the server asks for so another site
  // can't make them on the user's behalf.
  const signIn = path.startsWith('/auth/')
  if (signIn) headers['X-TCTA-Client'] = 'web'
  try {
    return await fetch(`${API_BASE_URL}/api${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : isForm ? body : JSON.stringify(snakeizeKeys(body)),
      credentials: signIn ? 'include' : 'same-origin',
      signal,
    })
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') throw err
    throw new ApiError('Unable to reach the server. Check your connection and try again.', 0)
  }
}

function errorMessage(status: number, payload: unknown, fieldErrors: Record<string, string[]>): string {
  if (payload && typeof payload === 'object' && 'detail' in payload && typeof payload.detail === 'string') {
    return payload.detail
  }
  const firstFieldError = Object.values(fieldErrors)[0]?.[0]
  if (firstFieldError) return firstFieldError
  if (status === 401) return 'Your session has expired. Please log in again.'
  if (status === 403) return 'You do not have permission to do this.'
  if (status === 404) return 'The requested item was not found.'
  if (status >= 500) return 'Something went wrong on the server. Please try again later.'
  return 'The request could not be completed.'
}

// DRF validation errors look like { field: ["message", ...], non_field_errors: [...] }.
function extractFieldErrors(payload: unknown): Record<string, string[]> {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) return {}
  const errors: Record<string, string[]> = {}
  for (const [key, value] of Object.entries(payload as Record<string, unknown>)) {
    if (Array.isArray(value) && value.every(v => typeof v === 'string')) errors[key] = value
  }
  return errors
}

async function parse<T>(response: Response): Promise<T> {
  const text = response.status === 204 ? '' : await response.text()
  let payload: unknown = null
  if (text) {
    try {
      payload = camelizeKeys(JSON.parse(text))
    } catch {
      payload = null
    }
  }
  if (!response.ok) {
    const fieldErrors = extractFieldErrors(payload)
    throw new ApiError(errorMessage(response.status, payload, fieldErrors), response.status, fieldErrors)
  }
  return payload as T
}

let refreshInFlight: Promise<string | null> | null = null
/** How long to wait before trying the refresh cookie again (another tab may have just replaced it). */
export const REFRESH_RETRY_MS = 400

async function requestAccessToken(): Promise<string> {
  const { accessToken } = await parse<{ accessToken: string }>(await send('/auth/refresh/', { method: 'POST' }))
  return accessToken
}

/** A new access token from the refresh cookie; clears the session if the cookie no longer works. */
function refreshAccessToken(): Promise<string | null> {
  refreshInFlight ??= (async () => {
    if (!loadSession()) return null
    try {
      let token: string
      try {
        token = await requestAccessToken()
      } catch (err) {
        // Two tabs refreshing at once: the one that lost the race retries with the cookie the other one got.
        if (!(err instanceof ApiError) || err.status !== 401) throw err
        await new Promise(resolve => setTimeout(resolve, REFRESH_RETRY_MS))
        token = await requestAccessToken()
      }
      setAccessToken(token)
      return token
    } catch {
      clearSession()
      return null
    }
  })().finally(() => {
    refreshInFlight = null
  })
  return refreshInFlight
}

async function sendWithAuth(path: string, options: RequestOptions): Promise<Response> {
  const signedIn = (options.auth ?? true) && loadSession() !== null
  // After a reload this tab has no access token yet: get one before the first request.
  const token = signedIn ? (getAccessToken() ?? (await refreshAccessToken())) : null
  let response = await send(path, options, token)
  if (response.status === 401 && signedIn) {
    const renewed = await refreshAccessToken()
    if (renewed) response = await send(path, options, renewed)
  }
  return response
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  return parse<T>(await sendWithAuth(path, options))
}

/** GET a file (e.g. a claim attachment) with the same auth and token refresh as `apiRequest`. */
export async function apiBlob(path: string): Promise<Blob> {
  const response = await sendWithAuth(path, {})
  if (!response.ok) await parse(response)
  return response.blob()
}

/** GET a collection; accepts a plain array or a DRF paginated `{ results: [...] }` body. */
export async function apiList<T>(path: string, signal?: AbortSignal): Promise<T[]> {
  const data = await apiRequest<T[] | { results: T[] }>(path, { signal })
  return Array.isArray(data) ? data : data.results
}
