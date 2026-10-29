import { useState } from 'react'
import type { Resource } from '../../api/resources'
import type { Auction } from '../../api/types'
import { useResource } from '../../api/useResource'
import { ResourceStatus } from '../../components/Loaded'
import AuctionModal from './AuctionModal'
import ImportTimetableModal from './ImportTimetableModal'

type Editing = { auction: Auction | null; enterResults: boolean }

/**
 * An admin auction screen: the title, + Add Auction, the list, and the add/edit form. `children`
 * renders the list and gets `edit` to open an auction (or its results) in the form. `timetables`
 * adds the Import from Excel button and shows `above` (the timetable documents) over the list.
 */
export default function AuctionAdminSection({
  title,
  resource,
  timetables = false,
  above,
  children,
}: {
  title: string
  resource: Resource<Auction[]>
  timetables?: boolean
  above?: React.ReactNode
  children: (items: Auction[], edit: (auction: Auction, enterResults?: boolean) => void) => React.ReactNode
}) {
  const state = useResource(resource)
  const [editing, setEditing] = useState<Editing | null>(null)
  const [importing, setImporting] = useState(false)
  const edit = (auction: Auction, enterResults = false) => setEditing({ auction, enterResults })

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <h2 className="text-2xl font-bold" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>
          {title}
        </h2>
        <div className={`${timetables ? 'grid grid-cols-2 w-full sm:flex sm:w-auto' : 'flex'} flex-wrap justify-end gap-2 ml-auto`}>
          {timetables && (
            <button
              onClick={() => setImporting(true)}
              className="px-3 sm:px-5 py-2 sm:py-2.5 rounded-lg text-sm font-semibold transition-all hover:opacity-90"
              style={{ border: '1px solid #1B3D2B', color: '#1B3D2B' }}
            >
              Import from Excel
            </button>
          )}
          <button
            onClick={() => setEditing({ auction: null, enterResults: false })}
            className="px-3 sm:px-5 py-2 sm:py-2.5 rounded-lg text-sm font-semibold text-white transition-all hover:opacity-90"
            style={{ backgroundColor: '#1B3D2B' }}
          >
            + Add Auction
          </button>
        </div>
      </div>
      {above}
      <ResourceStatus state={state} onRetry={state.reload}>{items => children(items, edit)}</ResourceStatus>
      {editing && (
        <AuctionModal
          auction={editing.auction}
          enterResults={editing.enterResults}
          onSaved={() => {
            setEditing(null)
            state.reload()
          }}
          onClose={() => setEditing(null)}
        />
      )}
      {importing && <ImportTimetableModal onImported={state.reload} onClose={() => setImporting(false)} />}
    </div>
  )
}

/** The small Edit button in a table row. */
export function EditButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button onClick={onClick} aria-label={label} className="text-xs px-3 py-1.5 rounded font-semibold" style={{ border: '1px solid #E0D8CE', color: '#1B3D2B' }}>
      Edit
    </button>
  )
}
