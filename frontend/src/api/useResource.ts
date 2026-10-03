import { useCallback, useEffect, useState } from 'react'
import { USE_MOCKS } from '../config'
import { ApiError, apiList, apiRequest } from './client'
import type { Resource } from './resources'

export type ResourceState<T> =
  | { status: 'loading' }
  | { status: 'error'; error: ApiError }
  | { status: 'success'; data: T }

/** Loads a resource. In mock mode the sample data is returned on the first render, with no loading state. */
export function useResource<T>(resource: Resource<T>): ResourceState<T> & { reload: () => void } {
  const [state, setState] = useState<ResourceState<T>>(() =>
    USE_MOCKS ? { status: 'success', data: resource.mock() } : { status: 'loading' },
  )
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (USE_MOCKS) return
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
  }, [resource, attempt])

  const reload = useCallback(() => {
    setState({ status: 'loading' })
    setAttempt(a => a + 1)
  }, [])
  return { ...state, reload }
}
