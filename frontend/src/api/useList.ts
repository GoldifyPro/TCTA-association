import { useCallback, useEffect, useState } from 'react'
import { USE_MOCKS } from '../config'
import { ApiError, apiList } from './client'
import type { ListResource } from './resources'

export type ListState<T> =
  | { status: 'loading' }
  | { status: 'error'; error: ApiError }
  | { status: 'success'; data: T[] }

/** Loads a collection. In mock mode the sample data is returned on the first render, with no loading state. */
export function useList<T>(resource: ListResource<T>): ListState<T> & { reload: () => void } {
  const [state, setState] = useState<ListState<T>>(() =>
    USE_MOCKS ? { status: 'success', data: resource.mock() } : { status: 'loading' },
  )
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (USE_MOCKS) return
    const controller = new AbortController()
    setState({ status: 'loading' })
    apiList<T>(resource.path, controller.signal).then(
      data => setState({ status: 'success', data }),
      (err: unknown) => {
        if (controller.signal.aborted) return
        setState({
          status: 'error',
          error: err instanceof ApiError ? err : new ApiError('Something went wrong. Please try again.', 0),
        })
      },
    )
    return () => controller.abort()
  }, [resource, attempt])

  const reload = useCallback(() => setAttempt(a => a + 1), [])
  return { ...state, reload }
}
