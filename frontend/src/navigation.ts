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
  // A news article (/news/<id>) belongs to News.
  if (normalized.startsWith(`${PAGE_PATHS.news}/`)) return 'news'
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
