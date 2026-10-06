import type { ReactNode } from 'react'
import { Navigate } from 'react-router'
import type { UserRole } from '../api/types'
import { PAGE_PATHS } from '../navigation'
import Login from '../pages/Login'
import { useAuth } from './useAuth'

const HOME_BY_ROLE: Record<UserRole, string> = {
  MEMBER: PAGE_PATHS.dashboard,
  ADMIN: PAGE_PATHS['admin-dashboard'],
}

/** Shows the login form in place when signed out, and sends users with another role to their own dashboard. */
export default function RequireRole({ role, children }: { role: UserRole; children: ReactNode }) {
  const { user } = useAuth()
  if (!user) return <Login forMembers={role === 'MEMBER'} />
  if (user.role !== role) return <Navigate to={HOME_BY_ROLE[user.role]} replace />
  return children
}
