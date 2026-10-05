import { useCallback, useEffect, useState } from 'react'
import { isLive } from '../config'
import { ApiError, apiList, apiRequest } from './client'
import type { Resource } from './resources'

export type ResourceState<T> =
  | { status: 'loading' }
  | { status: 'error'; error: ApiError }
  | { status: 'success'; data: T }

/** Loads a resource. While it isn't live, the sample data is returned on the first render, with no loading state. */
export function useResource<T>(resource: Resource<T>): ResourceState<T> & { reload: () => void } {
  const live = isLive(resource.key)
  const [state, setState] = useState<ResourceState<T>>(() =>
    live ? { status: 'loading' } : { status: 'success', data: resource.mock() },
  )
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (!live) return
    const controller = new AbortController()
    const request = resource.list
      ? (apiList(resource.path, controller.signal) as Promise<T>)
      : apiRequest<T>(resource.path, { signal: controller.signal })
    request.then(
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
  }, [live, resource, attempt])

  const reload = useCallback(() => {
    if (!live) {
      // Sample data can change in the demo (e.g. an admin adds an auction); read it again.
      setState({ status: 'success', data: resource.mock() })
      return
    }
    setState({ status: 'loading' })
    setAttempt(a => a + 1)
  }, [live, resource])
  return { ...state, reload }
}
