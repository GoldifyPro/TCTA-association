import type { ReactNode } from 'react'
import { MemoryRouter } from 'react-router'
import { AuthProvider } from '../auth/AuthContext'
import { saveSession } from '../auth/session'
import type { UserRole } from '../api/types'

export function Providers({ children }: { children: ReactNode }) {
  return (
    <MemoryRouter>
      <AuthProvider>{children}</AuthProvider>
    </MemoryRouter>
  )
}

export function signInAs(role: UserRole, email = role === 'ADMIN' ? 'admin@tcta.or.tz' : 'member@example.com') {
  saveSession({
    user: { email, name: role === 'ADMIN' ? 'TCTA Admin' : 'Coastal Cashew Traders Ltd', role },
    accessToken: 'test-access',
    refreshToken: 'test-refresh',
  })
}
