import { MOCK_STAFF_USERS } from '../../../mocks/accounts'
import { STAFF_ROLE_LABELS, STAFF_STATUS_LABELS } from '../../../lib/format'

export default function UsersSection() {
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>
          User Management
        </h2>
        <button className="px-5 py-2.5 rounded-lg text-sm font-semibold text-white transition-all hover:opacity-90" style={{ backgroundColor: '#1B3D2B' }}>
          + Add Admin User
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full" style={{ borderCollapse: 'collapse' }}>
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
            {MOCK_STAFF_USERS.map((user, i) => (
              <tr key={i} style={{ borderBottom: '1px solid #E0D8CE' }}>
                <td className="px-6 py-4 text-sm" style={{ color: '#1A1714' }}>{user.name}</td>
                <td className="px-6 py-4 text-sm" style={{ color: '#746C64' }}>{user.email}</td>
                <td className="px-6 py-4 text-sm" style={{ color: '#746C64' }}>{STAFF_ROLE_LABELS[user.role]}</td>
                <td className="px-6 py-4 text-sm">
                  <span className="px-3 py-1 rounded-full text-xs font-semibold" style={{ backgroundColor: '#C9E5D4', color: '#1B3D2B' }}>
                    {STAFF_STATUS_LABELS[user.status]}
                  </span>
                </td>
                <td className="px-6 py-4 text-center">
                  <button className="text-xs px-3 py-1 rounded mr-2" style={{ backgroundColor: '#F4F4F4', color: '#1B3D2B' }}>
                    Edit
                  </button>
                  <button className="text-xs px-3 py-1 rounded" style={{ backgroundColor: '#FEE2E2', color: '#1B3D2B' }}>
                    Revoke
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
