import type { ReactNode } from 'react'
import type { ListResource } from '../api/resources'
import { useList } from '../api/useList'
import type { ListState } from '../api/useList'

export function ListStatus<T>({
  state,
  onRetry,
  children,
}: {
  state: ListState<T>
  onRetry: () => void
  children: (items: T[]) => ReactNode
}) {
  if (state.status === 'success') return children(state.data)
  if (state.status === 'loading') {
    return (
      <p role="status" className="text-sm py-8" style={{ color: '#746C64' }}>
        Loading…
      </p>
    )
  }
  return (
    <div role="alert" className="rounded-lg p-5 bg-white" style={{ border: '1px solid #E0D8CE' }}>
      <p className="text-sm mb-3" style={{ color: '#991B1B' }}>{state.error.message}</p>
      <button onClick={onRetry} className="text-xs px-3 py-1.5 rounded" style={{ backgroundColor: '#F4F4F4', color: '#1B3D2B' }}>
        Try again
      </button>
    </div>
  )
}

/** Loads a list resource and renders `children` with the items, or a loading/error state. */
export default function Loaded<T>({ resource, children }: { resource: ListResource<T>; children: (items: T[]) => ReactNode }) {
  const state = useList(resource)
  return <ListStatus state={state} onRetry={state.reload}>{children}</ListStatus>
}
