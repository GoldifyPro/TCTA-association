import { useCallback, useEffect, useState } from 'react'
import { isLive } from '../config'
import { mockSeasonStats } from '../mocks/overview'
import { ApiError, apiRequest } from './client'
import type { SeasonStats } from './types'
import type { ResourceState } from './useResource'

/** Feature key in VITE_LIVE_FEATURES. */
export const SEASON_STATS = 'seasonStats'

type Answer = { status: 'error'; error: ApiError } | { status: 'success'; data: SeasonStats }

/** The Statistics section for a season (null: the current one). Like `useResource`, but the season can change. */
export function useSeasonStats(season: string | null, admin: boolean): ResourceState<SeasonStats> & { reload: () => void } {
  const live = isLive(SEASON_STATS)
  const [attempt, setAttempt] = useState(0)
  const path = `/statistics/season/${season ? `?season=${encodeURIComponent(season)}` : ''}`
  const request = `${path}#${attempt}`
  // The answer remembers which request it belongs to, so a new season shows "Loading…" until it arrives.
  const [answer, setAnswer] = useState<{ request: string; result: Answer } | null>(null)

  useEffect(() => {
    if (!live) return
    const controller = new AbortController()
    apiRequest<SeasonStats>(path, { signal: controller.signal }).then(
      data => setAnswer({ request, result: { status: 'success', data } }),
      (err: unknown) => {
        if (controller.signal.aborted) return
        const error = err instanceof ApiError ? err : new ApiError('Something went wrong. Please try again.', 0)
        setAnswer({ request, result: { status: 'error', error } })
      },
    )
    return () => controller.abort()
  }, [live, path, request])

  const reload = useCallback(() => setAttempt(a => a + 1), [])
  if (!live) return { status: 'success', data: mockSeasonStats(season, admin), reload }
  if (answer?.request !== request) return { status: 'loading', reload }
  return { ...answer.result, reload }
}
