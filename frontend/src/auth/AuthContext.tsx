import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { changePassword as changePasswordRequest, login as loginRequest, logout as logoutRequest } from '../api/auth'
import type { AuthUser } from '../api/types'
import { clearSession, loadSession, saveSession, subscribeToSession } from './session'
import { AuthContext } from './useAuth'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => loadSession()?.user ?? null)

  useEffect(() => subscribeToSession(session => setUser(session?.user ?? null)), [])

  const login = useCallback(async (email: string, password: string) => {
    const session = await loginRequest(email, password)
    saveSession(session)
    return session.user
  }, [])

  const logout = useCallback(() => {
    const session = loadSession()
    if (session) logoutRequest(session.refreshToken)
    clearSession()
  }, [])

  const changePassword = useCallback(async (currentPassword: string, newPassword: string) => {
    const updated = await changePasswordRequest(currentPassword, newPassword)
    const session = loadSession()
    if (session) saveSession({ ...session, user: updated })
  }, [])

  const value = useMemo(() => ({ user, login, logout, changePassword }), [user, login, logout, changePassword])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
