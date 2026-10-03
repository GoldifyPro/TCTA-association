import { USE_MOCKS } from '../config'
import { ApiError, apiRequest } from './client'
import type { Session } from './types'

export async function login(email: string, password: string): Promise<Session> {
  if (USE_MOCKS) {
    const { mockLogin } = await import('../mocks/auth')
    return mockLogin(email, password)
  }
  try {
    return await apiRequest<Session>('/auth/login/', { method: 'POST', body: { email, password }, auth: false })
  } catch (err) {
    if (err instanceof ApiError && (err.status === 400 || err.status === 401)) {
      throw new ApiError('Invalid email or password', err.status, err.fieldErrors)
    }
    throw err
  }
}

/** Asks the backend to invalidate the refresh token. Best effort: local sign-out happens regardless. */
export function logout(refreshToken: string): void {
  if (USE_MOCKS) return
  apiRequest('/auth/logout/', { method: 'POST', body: { refreshToken } }).catch(() => {})
}
