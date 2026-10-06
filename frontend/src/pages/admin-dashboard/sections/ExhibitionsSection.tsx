import { useState } from 'react'
import { eventDates } from '../../../api/events'
import { RESOURCES } from '../../../api/resources'
import type { EventItem } from '../../../api/types'
import { useResource } from '../../../api/useResource'
import { ResourceStatus } from '../../../components/Loaded'
import { EVENT_TYPE_LABELS } from '../../../lib/format'
import EventModal from '../EventModal'

/** Admin › Exhibitions: every event (exhibitions included), drafts too. */
export default function ExhibitionsSection() {
  const state = useResource(RESOURCES.adminEvents)
  // undefined: closed; null: adding a new event.
  const [editing, setEditing] = useState<EventItem | null | undefined>(undefined)

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <h2 className="text-2xl font-bold" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>
          Events & Exhibitions
        </h2>
        <button
          onClick={() => setEditing(null)}
          className="px-5 py-2.5 rounded-lg text-sm font-semibold text-white transition-all hover:opacity-90"
          style={{ backgroundColor: '#1B3D2B' }}
        >
          + Add Event
        </button>
      </div>
      <ResourceStatus state={state} onRetry={state.reload}>
        {events =>
          events.length === 0 ? (
            <p className="text-sm py-6" style={{ color: '#746C64' }}>No events yet. Add the first one with + Add Event.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {events.map(event => (
                <div key={event.id} className="rounded-lg p-5 bg-white" style={{ border: '1px solid #E0D8CE' }}>
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div>
                      <p className="text-xs font-semibold mb-1" style={{ color: '#C49228' }}>{EVENT_TYPE_LABELS[event.type]}</p>
                      <h3 className="text-sm font-bold" style={{ color: '#1B3D2B' }}>{event.title}</h3>
                    </div>
                    <span
                      className="px-2.5 py-1 rounded-full text-xs font-semibold flex-shrink-0"
                      style={{ backgroundColor: event.status === 'PUBLISHED' ? '#C9E5D4' : '#FAF0D4', color: '#1B3D2B' }}
                    >
                      {event.status === 'PUBLISHED' ? 'Published' : 'Draft'}
                    </span>
                  </div>
                  <div className="space-y-2 text-xs mb-4">
                    <div className="flex justify-between">
                      <span style={{ color: '#746C64' }}>Location:</span>
                      <span style={{ color: '#1A1714' }}>{event.location}</span>
                    </div>
                    <div className="flex justify-between">
                      <span style={{ color: '#746C64' }}>Dates:</span>
                      <span style={{ color: '#1A1714' }}>{eventDates(event)}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => setEditing(event)}
                    aria-label={`Edit ${event.title}`}
                    className="w-full py-2 rounded text-xs font-semibold"
                    style={{ border: '1px solid #E0D8CE', color: '#1B3D2B' }}
                  >
                    Edit
                  </button>
                </div>
              ))}
            </div>
          )
        }
      </ResourceStatus>
      {editing !== undefined && (
        <EventModal
          key={editing?.id ?? 'new'}
          event={editing}
          onSaved={() => {
            setEditing(undefined)
            state.reload()
          }}
          onClose={() => setEditing(undefined)}
        />
      )}
    </div>
  )
}
