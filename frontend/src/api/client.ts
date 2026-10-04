import { API_BASE_URL } from '../config'
import { clearSession, loadSession, saveSession } from '../auth/session'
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

async function send(path: string, { method = 'GET', body, signal }: RequestOptions, token?: string) {
  const isForm = body instanceof FormData
  const headers: Record<string, string> = { Accept: 'application/json' }
  // FormData sets its own multipart Content-Type with the boundary.
  if (body !== undefined && !isForm) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`
  try {
    return await fetch(`${API_BASE_URL}/api${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : isForm ? body : JSON.stringify(snakeizeKeys(body)),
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

/** Exchanges the refresh token for a new access token; clears the session if that fails. */
function refreshAccessToken(): Promise<string | null> {
  refreshInFlight ??= (async () => {
    const session = loadSession()
    if (!session) return null
    try {
      const response = await send('/auth/refresh/', { method: 'POST', body: { refreshToken: session.refreshToken } })
      const tokens = await parse<{ accessToken: string; refreshToken?: string }>(response)
      saveSession({ ...session, accessToken: tokens.accessToken, refreshToken: tokens.refreshToken ?? session.refreshToken })
      return tokens.accessToken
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
  const useAuth = options.auth ?? true
  const session = useAuth ? loadSession() : null
  let response = await send(path, options, session?.accessToken)
  if (response.status === 401 && session) {
    const token = await refreshAccessToken()
    if (token) response = await send(path, options, token)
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
