import { useCallback } from 'react'
import { useLocation, useNavigate } from 'react-router'
import type { Page } from './types'

export const PAGE_PATHS: Record<Page, string> = {
  home: '/',
  about: '/about',
  membership: '/membership',
  team: '/team',
  news: '/news',
  events: '/events',
  bulletins: '/bulletins',
  contact: '/contact',
  register: '/register',
  'app-status': '/application-status',
  payment: '/payment',
  'membership-active': '/membership/active',
  verify: '/verify',
  'forgot-password': '/forgot-password',
  'reset-password': '/reset-password',
  dashboard: '/dashboard',
  'admin-dashboard': '/admin',
}

const PAGES_BY_PATH = new Map(
  (Object.entries(PAGE_PATHS) as [Page, string][]).map(([page, path]) => [path, page]),
)

export function pageFromPath(pathname: string): Page | undefined {
  const normalized = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname
  // A news article (/news/<id>) belongs to News; a dashboard section (/admin/claims) to its dashboard.
  if (normalized.startsWith(`${PAGE_PATHS.news}/`)) return 'news'
  if (normalized.startsWith(`${PAGE_PATHS.dashboard}/`)) return 'dashboard'
  if (normalized.startsWith(`${PAGE_PATHS['admin-dashboard']}/`)) return 'admin-dashboard'
  return PAGES_BY_PATH.get(normalized)
}

export function useCurrentPage(): Page | undefined {
  return pageFromPath(useLocation().pathname)
}

export function useNav() {
  const navigate = useNavigate()
  return useCallback(
    (page: Page) => {
      navigate(PAGE_PATHS[page])
      setTimeout(() => window.scrollTo({ top: 0, behavior: 'smooth' }), 0)
    },
    [navigate],
  )
}

/**
 * A dashboard's current section, kept in the address (`/admin/claims`) so refreshing, Back and shared
 * links return to it. The default section has the plain address (`/admin`); anything unknown shows it too.
 */
export function useSectionInPath<T extends string>(base: string, sections: readonly T[], fallback: T): [T, (next: T) => void] {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const rest = pathname.startsWith(`${base}/`) ? pathname.slice(base.length + 1).replace(/\/+$/, '') : ''
  const section = sections.find(s => s === rest) ?? fallback
  const select = useCallback(
    (next: T) => {
      if (next !== section) navigate(next === fallback ? base : `${base}/${next}`)
    },
    [navigate, base, fallback, section],
  )
  return [section, select]
}
