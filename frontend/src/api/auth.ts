import { isLive } from '../config'
import { mockChangePassword, mockLogin } from '../mocks/auth'
import { ApiError, apiRequest } from './client'
import type { AuthUser, Session } from './types'

export async function login(email: string, password: string): Promise<Session> {
  if (!isLive('auth')) return mockLogin(email, password)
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
  if (!isLive('auth')) return
  apiRequest('/auth/logout/', { method: 'POST', body: { refreshToken } }).catch(() => {})
}

/** Replaces the signed-in user's password; returns the updated user (no longer `mustChangePassword`). */
export async function changePassword(currentPassword: string, newPassword: string): Promise<AuthUser> {
  if (!isLive('auth')) return mockChangePassword(currentPassword, newPassword)
  const { user } = await apiRequest<{ user: AuthUser }>('/auth/change-password/', {
    method: 'POST',
    body: { currentPassword, newPassword },
  })
  return user
}
