import { eventDates, eventImage, eventIsPast, eventMonth } from '../api/events'
import { RESOURCES } from '../api/resources'
import type { EventItem } from '../api/types'
import { useResource } from '../api/useResource'
import { ResourceStatus } from '../components/Loaded'
import Reveal from '../components/Reveal'
import { EVENT_TYPE_LABELS, todayISO } from '../lib/format'

function EventCard({ event, index }: { event: EventItem; index: number }) {
  return (
    <Reveal delay={index * 70}>
      <div
        className="bg-white rounded-xl overflow-hidden transition-shadow h-full flex flex-col"
        style={{ border: '1px solid #E5E0D8' }}
        onMouseEnter={e => (e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.1)')}
        onMouseLeave={e => (e.currentTarget.style.boxShadow = 'none')}
      >
        {/* Image */}
        <div
          className="w-full h-48 bg-cover bg-center shrink-0"
          style={{
            backgroundColor: '#D9EDE2',
            backgroundImage: `url(${eventImage(event)})`,
          }}
        />
        {/* Content */}
        <div className="p-6 flex flex-col flex-1">
          {/* Date and Type */}
          <div className="flex flex-wrap items-center gap-3 mb-3">
            <span className="text-sm font-bold" style={{ fontFamily: 'Lora, Georgia, serif', color: '#0F2118' }}>
              {eventMonth(event)}
            </span>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full" style={{ backgroundColor: '#F4F4F4', color: '#4D4540' }}>
              {EVENT_TYPE_LABELS[event.type]}
            </span>
            {event.registrationOpen && (
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full" style={{ backgroundColor: '#FEF3C7', color: '#7A5C10' }}>
                Registration open
              </span>
            )}
          </div>
          {/* Title */}
          <h3 className="font-bold mb-3 text-sm leading-snug" style={{ color: '#0F2118', fontFamily: 'Lora, Georgia, serif' }}>
            {event.title}
          </h3>
          {/* Location and Date Detail */}
          <div className="flex flex-wrap gap-2 mb-3">
            <span className="text-xs" style={{ color: '#A09890' }}>
              📍 {event.location}
            </span>
            <span className="text-xs" style={{ color: '#A09890' }}>
              {eventDates(event)}
            </span>
          </div>
          {/* Description */}
          {event.description && (
            <p className="text-xs leading-relaxed whitespace-pre-line" style={{ color: '#4D4540' }}>
              {event.description}
            </p>
          )}
          {(event.booth || event.contact) && (
            <p className="text-xs mt-3" style={{ color: '#746C64' }}>
              {[event.booth && `Booth: ${event.booth}`, event.contact && `Contact: ${event.contact}`].filter(Boolean).join(' · ')}
            </p>
          )}
        </div>
      </div>
    </Reveal>
  )
}

export default function Events() {
  const state = useResource(RESOURCES.events)
  return (
    <div className="pt-16">
      {/* Header */}
      <div style={{ backgroundColor: '#0F2118' }} className="py-14">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 text-center">
          <p className="text-xs font-semibold uppercase tracking-widest mb-4" style={{ color: '#C49228' }}>
            What's On
          </p>
          <h1 className="text-5xl font-bold text-white mb-4" style={{ fontFamily: 'Lora, Georgia, serif', letterSpacing: '-0.025em' }}>
            Events
          </h1>
          <p className="text-base mx-auto" style={{ color: '#7FA891', fontWeight: 300 }}>
            Member meetings, training sessions, industry events, exhibitions and TCTA gatherings.
          </p>
        </div>
      </div>

      <section className="py-20 bg-white max-w-7xl mx-auto px-6 lg:px-12">
        <ResourceStatus state={state} onRetry={state.reload}>
          {events => {
            const today = todayISO()
            const upcoming = events.filter(e => !eventIsPast(e, today))
            const past = events.filter(e => eventIsPast(e, today)).reverse()
            return (
              <>
                {upcoming.length === 0 ? (
                  <p className="text-center text-sm py-10" style={{ color: '#746C64' }}>No upcoming events at the moment.</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-8 auto-rows-fr">
                    {upcoming.map((event, i) => <EventCard key={event.id} event={event} index={i} />)}
                  </div>
                )}
                {past.length > 0 && (
                  <div className="mt-20">
                    <h2 className="text-2xl font-bold mb-8" style={{ color: '#0F2118', fontFamily: 'Lora, Georgia, serif' }}>Past Events</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 auto-rows-fr opacity-80">
                      {past.map((event, i) => <EventCard key={event.id} event={event} index={i} />)}
                    </div>
                  </div>
                )}
              </>
            )
          }}
        </ResourceStatus>
      </section>
    </div>
  )
}
