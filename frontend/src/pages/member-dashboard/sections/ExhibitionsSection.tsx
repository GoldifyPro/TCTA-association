import Loaded from '../../../components/Loaded'
import { eventDates, eventImage, eventIsPast } from '../../../api/events'
import { RESOURCES } from '../../../api/resources'
import type { EventItem } from '../../../api/types'
import { EVENT_TYPE_LABELS, todayISO } from '../../../lib/format'

function badge(event: EventItem, today: string): { label: string; background: string; color: string } {
  if (eventIsPast(event, today)) return { label: 'Completed', background: '#F4F4F4', color: '#746C64' }
  if (event.registrationOpen) return { label: 'Registration Open', background: '#FEF3C7', color: '#7A5C10' }
  if (!event.dateConfirmed) return { label: 'Date TBC', background: '#FEF3C7', color: '#7A5C10' }
  return { label: 'Upcoming', background: '#C9E5D4', color: '#1B3D2B' }
}

function ExhibitionsView({ items }: { items: EventItem[] }) {
  const today = todayISO()
  // Upcoming first (soonest on top), then past ones (latest on top).
  const sorted = [...items.filter(e => !eventIsPast(e, today)), ...items.filter(e => eventIsPast(e, today)).reverse()]
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6" style={{ fontFamily: 'Lora, Georgia, serif', color: '#1B3D2B' }}>Events & Exhibitions</h1>
      {sorted.length === 0 && <p className="text-sm" style={{ color: '#746C64' }}>No events yet.</p>}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {sorted.map(event => {
          const status = badge(event, today)
          return (
            <div key={event.id} className="rounded-lg overflow-hidden" style={{ border: '1px solid #E5E0D8', backgroundColor: 'white' }}>
              <div className="h-40 bg-cover bg-center" style={{ backgroundImage: `url(${eventImage(event)})`, backgroundColor: '#D9EDE2' }} />
              <div className="p-5">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="text-xs font-semibold mb-1" style={{ color: '#C49228' }}>{EVENT_TYPE_LABELS[event.type]}</p>
                    <h3 className="text-sm font-bold" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>{event.title}</h3>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-xs font-semibold flex-shrink-0" style={{ backgroundColor: status.background, color: status.color }}>
                    {status.label}
                  </span>
                </div>
                {event.description && <p className="text-xs leading-relaxed mb-3" style={{ color: '#4D4540' }}>{event.description}</p>}
                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span style={{ color: '#746C64' }}>Location:</span>
                    <span style={{ color: '#1A1714' }}>{event.location}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span style={{ color: '#746C64' }}>Dates:</span>
                    <span className="font-bold" style={{ color: '#1B3D2B' }}>{eventDates(event)}</span>
                  </div>
                  {event.booth && (
                    <div className="flex justify-between text-xs">
                      <span style={{ color: '#746C64' }}>Booth:</span>
                      <span style={{ color: '#1A1714' }}>{event.booth}</span>
                    </div>
                  )}
                  {event.contact && (
                    <div className="flex justify-between text-xs pt-2" style={{ borderTop: '1px solid #E5E0D8' }}>
                      <span style={{ color: '#746C64' }}>Contact:</span>
                      <span className="text-right" style={{ color: '#1A1714' }}>{event.contact}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

/** Member › Exhibitions: every published event, exhibitions included. */
export default function ExhibitionsSection() {
  return <Loaded resource={RESOURCES.events}>{items => <ExhibitionsView items={items} />}</Loaded>
}
