import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { login as loginRequest, logout as logoutRequest } from '../api/auth'
import type { AuthUser } from '../api/types'
import { clearSession, loadSession, saveSession, subscribeToSession } from './session'

type AuthContextValue = {
  user: AuthUser | null
  login: (email: string, password: string) => Promise<AuthUser>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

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

  const value = useMemo(() => ({ user, login, logout }), [user, login, logout])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}
