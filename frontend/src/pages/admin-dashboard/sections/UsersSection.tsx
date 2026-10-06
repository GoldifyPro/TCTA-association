import { useState } from 'react'
import { ApiError } from '../../../api/client'
import { RESOURCES } from '../../../api/resources'
import { updateStaff } from '../../../api/staff'
import type { StaffUser } from '../../../api/types'
import { useResource } from '../../../api/useResource'
import { ResourceStatus } from '../../../components/Loaded'
import { STAFF_ROLE_LABELS, STAFF_STATUS_LABELS } from '../../../lib/format'
import StaffModal from '../StaffModal'

function AccessButton({ user, onChanged, onError }: { user: StaffUser; onChanged: () => void; onError: (message: string) => void }) {
  const [confirming, setConfirming] = useState(false)
  const active = user.status === 'ACTIVE'
  const change = () => {
    setConfirming(false)
    updateStaff(user.id, { isActive: !active }).then(onChanged, (err: unknown) =>
      onError(err instanceof ApiError ? err.message : 'Could not change access. Please try again.'),
    )
  }
  if (user.isYou) return null
  if (!active) {
    return (
      <button onClick={change} className="text-xs px-3 py-1 rounded" style={{ backgroundColor: '#C9E5D4', color: '#1B3D2B' }}>
        Restore
      </button>
    )
  }
  return confirming ? (
    <span className="inline-flex items-center gap-1 text-xs">
      <button onClick={change} className="px-3 py-1 rounded text-white font-semibold" style={{ backgroundColor: '#991B1B' }}>Revoke access</button>
      <button onClick={() => setConfirming(false)} className="px-3 py-1 rounded" style={{ border: '1px solid #E0D8CE' }}>Cancel</button>
    </span>
  ) : (
    <button onClick={() => setConfirming(true)} className="text-xs px-3 py-1 rounded" style={{ backgroundColor: '#FEE2E2', color: '#1B3D2B' }}>
      Revoke
    </button>
  )
}

/** Admin › User Management: TCTA staff accounts. Every staff account has full access for now. */
export default function UsersSection() {
  const state = useResource(RESOURCES.staffUsers)
  // undefined: closed; null: adding a new person.
  const [editing, setEditing] = useState<StaffUser | null | undefined>(undefined)
  const [error, setError] = useState('')

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <h2 className="text-2xl font-bold" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>
          User Management
        </h2>
        <button
          onClick={() => setEditing(null)}
          className="px-5 py-2.5 rounded-lg text-sm font-semibold text-white transition-all hover:opacity-90"
          style={{ backgroundColor: '#1B3D2B' }}
        >
          + Add Staff User
        </button>
      </div>
      {error && (
        <div role="alert" className="mb-4 p-3 rounded-lg text-sm" style={{ backgroundColor: '#FEE2E2', color: '#991B1B' }}>{error}</div>
      )}
      <ResourceStatus state={state} onRetry={state.reload}>
        {users => (
          <div className="overflow-x-auto">
            <table className="w-full stack-table" style={{ borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ backgroundColor: '#1B3D2B', color: 'white' }}>
                  <th className="px-6 py-3 text-left text-sm font-semibold">Name</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold">Email</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold">Role</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold">Status</th>
                  <th className="px-6 py-3 text-center text-sm font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map(user => (
                  <tr key={user.id} style={{ borderBottom: '1px solid #E0D8CE' }}>
                    <td data-label="Name" className="px-6 py-4 text-sm" style={{ color: '#1A1714' }}>
                      {user.name}
                      {user.isYou && <span className="text-xs ml-2" style={{ color: '#746C64' }}>(you)</span>}
                    </td>
                    <td data-label="Email" className="px-6 py-4 text-sm" style={{ color: '#746C64' }}>{user.email}</td>
                    <td data-label="Role" className="px-6 py-4 text-sm" style={{ color: '#746C64' }}>{STAFF_ROLE_LABELS[user.staffRole]}</td>
                    <td data-label="Status" className="px-6 py-4 text-sm">
                      <span
                        className="px-3 py-1 rounded-full text-xs font-semibold"
                        style={{ backgroundColor: user.status === 'ACTIVE' ? '#C9E5D4' : '#FEE2E2', color: '#1B3D2B' }}
                      >
                        {STAFF_STATUS_LABELS[user.status]}
                      </span>
                    </td>
                    <td data-label="" className="px-6 py-4 text-center whitespace-nowrap">
                      <button
                        onClick={() => setEditing(user)}
                        aria-label={`Edit ${user.name}`}
                        className="text-xs px-3 py-1 rounded mr-2"
                        style={{ backgroundColor: '#F4F4F4', color: '#1B3D2B' }}
                      >
                        Edit
                      </button>
                      <AccessButton
                        user={user}
                        onChanged={() => {
                          setError('')
                          state.reload()
                        }}
                        onError={setError}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </ResourceStatus>
      <p className="text-xs mt-4" style={{ color: '#746C64' }}>
        Every staff user has full access for now. Revoked users cannot sign in and are signed out straight away.
      </p>
      {editing !== undefined && (
        <StaffModal key={editing?.id ?? 'new'} user={editing} onSaved={state.reload} onClose={() => setEditing(undefined)} />
      )}
    </div>
  )
}
