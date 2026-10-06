import { useState } from 'react'
import Loaded from '../../../components/Loaded'
import { RESOURCES } from '../../../api/resources'
import type { CooperativeUnion } from '../../../api/types'
import { mergeByKey, upsertByKey } from '../../../lib/collections'
import { formatNumber } from '../../../lib/format'
import UnionModal from '../UnionModal'

const unionKey = (union: CooperativeUnion) => String(union.id)

function UnionsView({ items }: { items: CooperativeUnion[] }) {
  const [changes, setChanges] = useState<CooperativeUnion[]>([])
  // undefined: closed; null: adding a new union.
  const [editing, setEditing] = useState<CooperativeUnion | null | undefined>(undefined)
  const unions = mergeByKey(items, changes, unionKey)

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <h2 className="text-2xl font-bold" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>
          Cooperative Unions
        </h2>
        <button onClick={() => setEditing(null)} className="px-5 py-2.5 rounded-lg text-sm font-semibold text-white transition-all hover:opacity-90" style={{ backgroundColor: '#1B3D2B' }}>
          + Add Union
        </button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {unions.map(union => (
          <div key={union.id} className="rounded-lg p-6" style={{ border: '1px solid #E5E0D8', backgroundColor: 'white', textAlign: 'center' }}>
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center mb-4 mx-auto text-2xl font-bold text-white"
              style={{ backgroundColor: '#C49228' }}
            >
              {union.name.charAt(0)}
            </div>
            <h3 className="text-sm font-bold mb-3" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>
              {union.name} LTD
            </h3>
            {!union.isActive && (
              <p className="text-xs font-semibold -mt-2 mb-3" style={{ color: '#991B1B' }}>Hidden from members</p>
            )}
            <div className="space-y-2 mb-4">
              <div>
                <p className="text-xs" style={{ color: '#746C64' }}>Location</p>
                <p className="text-xs font-semibold" style={{ color: '#1A1714' }}>{union.location}</p>
              </div>
              <div>
                <p className="text-xs" style={{ color: '#746C64' }}>Members</p>
                <p className="text-xs font-semibold" style={{ color: '#1B3D2B' }}>{union.memberCount === null ? '—' : formatNumber(union.memberCount)}</p>
              </div>
            </div>
            <button onClick={() => setEditing(union)} className="w-full py-2 rounded text-xs font-semibold text-white" style={{ backgroundColor: '#1B3D2B' }}>
              View Details
            </button>
          </div>
        ))}
      </div>
      {editing !== undefined && (
        <UnionModal
          key={editing?.id ?? 'new'}
          union={editing}
          onSaved={saved => {
            setChanges(current => upsertByKey(current, saved, unionKey))
            setEditing(undefined)
          }}
          onClose={() => setEditing(undefined)}
        />
      )}
    </div>
  )
}

export default function UnionsSection() {
  return <Loaded resource={RESOURCES.unions}>{items => <UnionsView items={items} />}</Loaded>
}
