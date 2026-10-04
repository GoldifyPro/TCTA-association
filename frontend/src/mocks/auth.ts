import { ApiError } from '../api/client'
import type { AuthUser, Session } from '../api/types'
import { loadSession } from '../auth/session'

// Demo accounts for mock mode only. vite.config.ts stubs this module out of the
// build as soon as `auth` is live, so these credentials never ship with a backend.
const DEMO_ADMIN = { email: 'admin@tcta.or.tz', password: 'admin123', name: 'TCTA Admin' }

export const DEMO_LOGIN_HINT = `Demo Member: Any email/password | Admin: ${DEMO_ADMIN.email} / ${DEMO_ADMIN.password}`

export async function mockLogin(email: string, password: string): Promise<Session> {
  const isAdmin = email === DEMO_ADMIN.email && password === DEMO_ADMIN.password
  return {
    user: isAdmin
      ? { email, name: DEMO_ADMIN.name, role: 'ADMIN' }
      : { email, name: 'Coastal Cashew Traders Ltd', role: 'MEMBER' },
    accessToken: 'mock-access-token',
    refreshToken: 'mock-refresh-token',
  }
}

export async function mockChangePassword(currentPassword: string, newPassword: string): Promise<AuthUser> {
  if (newPassword.length < 8) {
    throw new ApiError('This password is too short. It must contain at least 8 characters.', 400, {
      newPassword: ['This password is too short. It must contain at least 8 characters.'],
    })
  }
  if (newPassword === currentPassword) throw new ApiError('Choose a password different from the current one.', 400)
  return { ...loadSession()!.user, mustChangePassword: false }
}
