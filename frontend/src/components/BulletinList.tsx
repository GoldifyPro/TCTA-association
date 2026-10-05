import { useState } from 'react'
import { fileUrl } from '../api/news'
import type { MarketBulletin } from '../api/types'
import { formatDateShort } from '../lib/format'

function BulletinCard({ bulletin }: { bulletin: MarketBulletin }) {
  const [open, setOpen] = useState(false)
  const label = [bulletin.issueNumber && `Issue ${bulletin.issueNumber}`, bulletin.period].filter(Boolean).join(' · ')
  return (
    <div className="bg-white rounded-lg p-6" style={{ border: '1px solid #E5E0D8' }}>
      <div className="flex flex-wrap items-center gap-3 mb-2">
        <span className="text-xs font-semibold px-2.5 py-1 rounded-full" style={{ backgroundColor: '#F4F4F4', color: '#746C64' }}>
          {label}
        </span>
        <span className="text-xs" style={{ color: '#A09890' }}>{formatDateShort(bulletin.publishedOn)}</span>
      </div>
      <h3 className="text-base font-bold mb-2" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>
        {bulletin.title}
      </h3>
      <p className="text-sm leading-relaxed" style={{ color: '#4D4540' }}>{bulletin.summary}</p>
      {open && bulletin.content && (
        <p className="text-sm leading-relaxed whitespace-pre-line mt-4 p-4 rounded" style={{ color: '#3D3830', backgroundColor: '#F7F5F0' }}>
          {bulletin.content}
        </p>
      )}
      {(bulletin.pdfUrl || bulletin.content) && (
        <div className="pt-4 mt-4 flex flex-wrap gap-2" style={{ borderTop: '1px solid #E5E0D8' }}>
          {bulletin.pdfUrl && (
            <a
              href={fileUrl(bulletin.pdfUrl)}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-semibold px-3 py-1.5 rounded text-white"
              style={{ backgroundColor: '#1B3D2B' }}
            >
              Open Bulletin (PDF)
            </a>
          )}
          {bulletin.content && (
            <button onClick={() => setOpen(!open)} className="text-xs font-semibold px-3 py-1.5 rounded" style={{ backgroundColor: '#F4F4F4', color: '#1B3D2B' }}>
              {open ? 'Show Less' : 'Read More'}
            </button>
          )}
        </div>
      )}
    </div>
  )
}

/** Published market bulletins, newest first: on the website and in Member › Marketing Bulletin. */
export default function BulletinList({ items }: { items: MarketBulletin[] }) {
  if (items.length === 0) return <p className="text-sm py-6" style={{ color: '#746C64' }}>No bulletins have been published yet.</p>
  return (
    <div className="space-y-5">
      {items.map(bulletin => <BulletinCard key={bulletin.id} bulletin={bulletin} />)}
    </div>
  )
}
