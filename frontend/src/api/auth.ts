import { isLive } from '../config'
import { mockChangePassword, mockConfirmPasswordReset, mockLogin, mockRequestPasswordReset } from '../mocks/auth'
import { ApiError, apiRequest } from './client'
import type { AuthUser, Session, UserRole } from './types'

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

/** Emails a link to choose a new password. The answer is the same whether or not the account exists. */
export async function requestPasswordReset(email: string): Promise<string> {
  if (!isLive('auth')) return mockRequestPasswordReset()
  const { detail } = await apiRequest<{ detail: string }>('/auth/password-reset/', { method: 'POST', body: { email }, auth: false })
  return detail
}

/** Sets the password from an emailed link (`uid` and `token` from its address); returns whose portal to log in to. */
export function confirmPasswordReset(uid: string, token: string, newPassword: string): Promise<{ detail: string; role: UserRole }> {
  if (!isLive('auth')) return mockConfirmPasswordReset(token, newPassword)
  return apiRequest('/auth/password-reset/confirm/', { method: 'POST', body: { uid, token, newPassword }, auth: false })
}
