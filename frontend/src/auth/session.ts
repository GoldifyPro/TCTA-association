import type { AuthUser } from '../api/types'

// Who is signed in is remembered across reloads (localStorage), but no token is: the refresh token is an
// httpOnly cookie only the server can read, and the short-lived access token lives in this tab's memory.
// After a reload, the API client fetches a new access token with the cookie on its first request.

const STORAGE_KEY = 'tcta.session'

export interface StoredSession {
  user: AuthUser
}

type Listener = (session: StoredSession | null) => void
const listeners = new Set<Listener>()
let accessToken: string | null = null

function isSession(value: unknown): value is StoredSession {
  if (!value || typeof value !== 'object') return false
  const v = value as Partial<StoredSession>
  return !!v.user && typeof v.user.email === 'string' && (v.user.role === 'MEMBER' || v.user.role === 'ADMIN')
}

function parse(raw: string | null): StoredSession | null {
  try {
    const parsed: unknown = JSON.parse(raw ?? 'null')
    return isSession(parsed) ? { user: parsed.user } : null
  } catch {
    return null
  }
}

function read(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY)
  } catch {
    return null
  }
}

export function loadSession(): StoredSession | null {
  const raw = read()
  const session = parse(raw)
  // Sessions saved before tokens moved to the cookie also hold tokens: forget them.
  if (session && raw?.includes('Token')) write(session)
  return session
}

function write(session: StoredSession) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ user: session.user }))
  } catch {
    // Storage blocked: the session lasts until this tab closes.
  }
}

/** Remembers the signed-in user and, when given, this tab's access token. */
export function saveSession(session: StoredSession & { accessToken?: string }) {
  write(session)
  if (session.accessToken) accessToken = session.accessToken
  listeners.forEach(listener => listener({ user: session.user }))
}

export function clearSession() {
  accessToken = null
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Nothing stored.
  }
  listeners.forEach(listener => listener(null))
}

export const getAccessToken = () => accessToken
export const setAccessToken = (token: string | null) => {
  accessToken = token
}

/** Notified when the session changes in this tab (login, logout) or in another tab. */
export function subscribeToSession(listener: Listener): () => void {
  listeners.add(listener)
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY || e.key === null) {
      const session = parse(e.newValue)
      if (!session) accessToken = null
      listener(session)
    }
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', onStorage)
  }
}
