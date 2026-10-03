import type { Session } from '../api/types'

// Demo accounts for mock mode only; this module is excluded from builds with VITE_USE_MOCKS=false.
const DEMO_ADMIN = { email: 'admin@tcta.or.tz', password: 'admin123', name: 'TCTA Admin' }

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
