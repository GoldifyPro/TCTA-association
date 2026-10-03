import type { Session } from '../api/types'

const STORAGE_KEY = 'tcta.session'

type Listener = (session: Session | null) => void
const listeners = new Set<Listener>()

function isSession(value: unknown): value is Session {
  if (!value || typeof value !== 'object') return false
  const v = value as Partial<Session>
  return (
    typeof v.accessToken === 'string' &&
    typeof v.refreshToken === 'string' &&
    !!v.user &&
    typeof v.user.email === 'string' &&
    (v.user.role === 'MEMBER' || v.user.role === 'ADMIN')
  )
}

function parse(raw: string | null): Session | null {
  try {
    const parsed: unknown = JSON.parse(raw ?? 'null')
    return isSession(parsed) ? parsed : null
  } catch {
    return null
  }
}

export function loadSession(): Session | null {
  return parse(localStorage.getItem(STORAGE_KEY))
}

export function saveSession(session: Session) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(session))
  listeners.forEach(listener => listener(session))
}

export function clearSession() {
  localStorage.removeItem(STORAGE_KEY)
  listeners.forEach(listener => listener(null))
}

/** Notified when the session changes in this tab (login, token refresh, logout) or in another tab. */
export function subscribeToSession(listener: Listener): () => void {
  listeners.add(listener)
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY || e.key === null) listener(parse(e.newValue))
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', onStorage)
  }
}
