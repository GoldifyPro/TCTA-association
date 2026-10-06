import { useCallback, useEffect, useState } from 'react'

/** Staff are signed out after this long without touching the page. (The server ends unused staff sessions after
 * STAFF_SESSION_HOURS as a backstop; it can't see mouse or keyboard use, so this is the real rule.) */
export const STAFF_IDLE_MS = 30 * 60 * 1000
/** How long before that a warning offers to stay signed in. */
export const IDLE_WARNING_MS = 60 * 1000

// Shared by every open tab, so working in one keeps the others signed in.
const LAST_ACTIVITY_KEY = 'tcta.lastActivity'
const ACTIVITY_EVENTS = ['pointerdown', 'keydown', 'wheel', 'touchstart', 'scroll'] as const

function readShared(): number {
  try {
    return Number(localStorage.getItem(LAST_ACTIVITY_KEY)) || 0
  } catch {
    return 0
  }
}

function writeShared(time: number) {
  try {
    localStorage.setItem(LAST_ACTIVITY_KEY, String(time))
  } catch {
    // Storage blocked: this tab still keeps its own time.
  }
}

/**
 * Calls `onIdle` once nobody has used the page (in any tab) for `limitMs`. In the last minute it returns
 * the seconds left, for a warning; using the page (or `stay`) cancels it.
 */
export function useIdleSignOut(onIdle: () => void, limitMs = STAFF_IDLE_MS) {
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null)
  // Bumped by `stay`, which the effect treats as activity.
  const [stayed, setStayed] = useState(0)
  const stay = useCallback(() => {
    setSecondsLeft(null)
    setStayed(n => n + 1)
  }, [])

  useEffect(() => {
    let last = Date.now()
    let lastWrite = last
    writeShared(last)

    const check = () => {
      const left = limitMs - (Date.now() - Math.max(last, readShared()))
      if (left <= 0) {
        setSecondsLeft(null)
        onIdle()
      } else {
        setSecondsLeft(left <= IDLE_WARNING_MS ? Math.ceil(left / 1000) : null)
      }
    }
    const active = () => {
      last = Date.now()
      // Writing on every mouse wheel tick isn't needed; twice a minute is plenty.
      if (last - lastWrite > 30_000) {
        lastWrite = last
        writeShared(last)
      }
      setSecondsLeft(null)
    }

    ACTIVITY_EVENTS.forEach(name => window.addEventListener(name, active, { passive: true }))
    document.addEventListener('visibilitychange', check)
    const timer = window.setInterval(check, 5_000)
    return () => {
      ACTIVITY_EVENTS.forEach(name => window.removeEventListener(name, active))
      document.removeEventListener('visibilitychange', check)
      window.clearInterval(timer)
    }
  }, [onIdle, limitMs, stayed])

  return { secondsLeft, stay }
}
