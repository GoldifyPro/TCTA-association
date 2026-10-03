import { useCallback } from 'react'
import { useLocation, useNavigate } from 'react-router'
import type { Page } from './types'

export const PAGE_PATHS: Record<Page, string> = {
  home: '/',
  about: '/about',
  'what-we-do': '/what-we-do',
  membership: '/membership',
  team: '/team',
  announcements: '/announcements',
  news: '/news',
  events: '/events',
  contact: '/contact',
  register: '/register',
  'app-status': '/application-status',
  payment: '/payment',
  'membership-active': '/membership/active',
  verify: '/verify',
  dashboard: '/dashboard',
  'admin-dashboard': '/admin',
}

const PAGES_BY_PATH = new Map(
  (Object.entries(PAGE_PATHS) as [Page, string][]).map(([page, path]) => [path, page]),
)

export function pageFromPath(pathname: string): Page | undefined {
  const normalized = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname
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
