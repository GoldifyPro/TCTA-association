import { useState } from 'react'
import { deleteAuction, openAuctionCatalogue, saveAuction } from '../../api/auctions'
import { ApiError } from '../../api/client'
import { RESOURCES } from '../../api/resources'
import type { Auction, AuctionChanges, AuctionStatus } from '../../api/types'
import { useResource } from '../../api/useResource'
import FilePicker from '../../components/FilePicker'
import { AUCTION_STATUS_LABELS, todayISO } from '../../lib/format'

const fieldClass = 'w-full px-3 py-2 rounded border text-sm bg-white'
const fieldStyle = { borderColor: '#E0D8CE', color: '#1A1714' }
const headingStyle = { color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }

// Numbers are kept as typed (strings) until saving.
type Form = {
  union: string
  number: string
  reference: string
  date: string
  venue: string
  offeredTonnes: string
  status: AuctionStatus
  soldTonnes: string
  highestPrice: string
  lowestPrice: string
  averagePrice: string
  notes: string
}

const text = (n: number | null) => (n === null ? '' : String(n))

function formOf(auction: Auction | null, enterResults: boolean): Form {
  if (!auction) {
    return { union: '', number: '', reference: '', date: '', venue: '', offeredTonnes: '', status: 'SCHEDULED', soldTonnes: '', highestPrice: '', lowestPrice: '', averagePrice: '', notes: '' }
  }
  return {
    union: String(auction.union),
    number: text(auction.number),
    reference: auction.reference,
    date: auction.date,
    venue: auction.venue,
    offeredTonnes: text(auction.offeredTonnes),
    status: enterResults && auction.status === 'SCHEDULED' ? 'SOLD' : auction.status,
    soldTonnes: text(auction.soldTonnes),
    highestPrice: text(auction.highestPrice),
    lowestPrice: text(auction.lowestPrice),
    averagePrice: text(auction.averagePrice),
    notes: auction.notes,
  }
}

/** Whole numbers (prices, auction number): digits only. */
const whole = (value: string) => value.replace(/[^\d]/g, '')
/** Tonnes: digits and one decimal point. */
const decimal = (value: string) => value.replace(/[^\d.]/g, '').replace(/(\..*)\./g, '$1')
const toNumber = (value: string) => (value.trim() === '' ? null : Number(value))

function changesOf(form: Form): AuctionChanges {
  return {
    union: Number(form.union),
    number: toNumber(form.number),
    reference: form.reference.trim(),
    date: form.date,
    venue: form.venue.trim(),
    offeredTonnes: toNumber(form.offeredTonnes),
    status: form.status,
    soldTonnes: toNumber(form.soldTonnes),
    highestPrice: toNumber(form.highestPrice),
    lowestPrice: toNumber(form.lowestPrice),
    averagePrice: toNumber(form.averagePrice),
    notes: form.notes.trim(),
  }
}

function Field({ label, children, wide }: { label: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <label className={`block ${wide ? 'md:col-span-2' : ''}`}>
      <span className="block text-xs font-semibold mb-1" style={{ color: '#746C64' }}>{label}</span>
      {children}
    </label>
  )
}

/**
 * Schedules an auction (`auction` null), edits one, or records its results (`enterResults` opens it
 * ready to mark as sold). The bidding happens on TMX; this records what the union and TMX publish.
 */
export default function AuctionModal({
  auction,
  enterResults = false,
  onSaved,
  onClose,
}: {
  auction: Auction | null
  enterResults?: boolean
  onSaved: () => void
  onClose: () => void
}) {
  const unions = useResource(RESOURCES.unions)
  const [form, setForm] = useState<Form>(() => formOf(auction, enterResults))
  const [catalogue, setCatalogue] = useState<File[]>([])
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [confirmingDelete, setConfirmingDelete] = useState(false)

  const set = <K extends keyof Form>(key: K, value: Form[K]) => setForm({ ...form, [key]: value })
  const changed = catalogue.length > 0 || JSON.stringify(form) !== JSON.stringify(formOf(auction, false))
  const canSave = changed && form.union !== '' && form.date !== ''
  const started = form.date !== '' && form.date <= todayISO()
  const statuses: AuctionStatus[] = started ? ['SCHEDULED', 'SOLD', 'UNSOLD', 'CANCELLED'] : ['SCHEDULED', 'CANCELLED']
  const canDelete = auction !== null && (auction.status === 'SCHEDULED' || auction.status === 'CANCELLED')

  const run = async (action: () => Promise<unknown>) => {
    setSaving(true)
    setError('')
    try {
      await action()
      onSaved()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not save. Please try again.')
      setSaving(false)
    }
  }
  const save = () => canSave && !saving && run(() => saveAuction(auction?.id ?? null, changesOf(form), catalogue[0] ?? null))
  const remove = () => auction && run(() => deleteAuction(auction.id))

  const title = !auction ? 'Add Auction' : enterResults ? `Enter Results: ${auction.displayId}` : `Edit Auction: ${auction.displayId}`
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: 'rgba(0,0,0,0.6)' }} onClick={onClose}>
      <div role="dialog" aria-label={title} className="bg-white rounded-lg max-w-2xl w-full max-h-screen overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="p-8">
          <h2 className="text-xl font-bold mb-6" style={headingStyle}>{title}</h2>

          <h3 className="text-sm font-bold mb-3" style={headingStyle}>Schedule</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <Field label="Union (required)">
              <select value={form.union} onChange={e => set('union', e.target.value)} className={fieldClass} style={fieldStyle}>
                <option value="">{unions.status === 'loading' ? 'Loading…' : 'Choose a union'}</option>
                {unions.status === 'success' &&
                  unions.data.map(union => (
                    <option key={union.id} value={union.id}>
                      {union.name} LTD{union.isActive ? '' : ' (hidden)'}
                    </option>
                  ))}
              </select>
            </Field>
            <Field label="Date (required)">
              <input type="date" value={form.date} onChange={e => set('date', e.target.value)} className={fieldClass} style={fieldStyle} />
            </Field>
            <Field label="Auction number this season">
              <input inputMode="numeric" value={form.number} onChange={e => set('number', whole(e.target.value))} placeholder="e.g. 3" className={fieldClass} style={fieldStyle} />
            </Field>
            <Field label="Their auction ID, if any">
              <input value={form.reference} onChange={e => set('reference', e.target.value)} placeholder="e.g. TMX-TANECU-RCN-CAT.003" className={fieldClass} style={fieldStyle} />
            </Field>
            <Field label="Venue">
              <input value={form.venue} onChange={e => set('venue', e.target.value)} placeholder="e.g. Mchichira, Tandahimba" className={fieldClass} style={fieldStyle} />
            </Field>
            <Field label="Tonnes on offer">
              <input inputMode="decimal" value={form.offeredTonnes} onChange={e => set('offeredTonnes', decimal(e.target.value))} className={fieldClass} style={fieldStyle} />
            </Field>
            <div className="md:col-span-2">
              <span className="block text-xs font-semibold mb-1" style={{ color: '#746C64' }}>Sales catalogue (PDF or image)</span>
              {auction?.hasCatalogue && catalogue.length === 0 && (
                <p className="text-xs mb-2" style={{ color: '#3D3830' }}>
                  A catalogue is attached.{' '}
                  <button type="button" onClick={() => openAuctionCatalogue(auction).catch(() => setError('Could not open the catalogue.'))} className="underline font-semibold" style={{ color: '#1B3D2B' }}>
                    View
                  </button>{' '}
                  · Choosing a new file replaces it.
                </p>
              )}
              <FilePicker files={catalogue} onChange={files => setCatalogue(files.slice(-1))}>
                <span className="block text-center text-xs py-3 rounded-lg" style={{ border: '1px dashed #C49228', color: '#1B3D2B' }}>
                  {catalogue.length ? 'Choose a different file' : 'Choose catalogue file'}
                </span>
              </FilePicker>
            </div>
          </div>

          <h3 className="text-sm font-bold mb-3" style={headingStyle}>Results</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-2">
            <Field label="Status">
              <select value={form.status} onChange={e => set('status', e.target.value as AuctionStatus)} className={fieldClass} style={fieldStyle}>
                {statuses.map(status => <option key={status} value={status}>{AUCTION_STATUS_LABELS[status]}</option>)}
              </select>
            </Field>
            {form.status === 'SOLD' && (
              <Field label="Tonnes sold">
                <input inputMode="decimal" value={form.soldTonnes} onChange={e => set('soldTonnes', decimal(e.target.value))} className={fieldClass} style={fieldStyle} />
              </Field>
            )}
          </div>
          {!started && <p className="text-xs mb-4" style={{ color: '#746C64' }}>Results can be entered from the auction date.</p>}
          {(form.status === 'SOLD' || form.status === 'UNSOLD') && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-2 mb-2">
                <Field label="Highest price (TZS/kg)">
                  <input inputMode="numeric" value={form.highestPrice} onChange={e => set('highestPrice', whole(e.target.value))} className={fieldClass} style={fieldStyle} />
                </Field>
                <Field label="Lowest price (TZS/kg)">
                  <input inputMode="numeric" value={form.lowestPrice} onChange={e => set('lowestPrice', whole(e.target.value))} className={fieldClass} style={fieldStyle} />
                </Field>
                <Field label="Average price (TZS/kg)">
                  <input inputMode="numeric" value={form.averagePrice} onChange={e => set('averagePrice', whole(e.target.value))} className={fieldClass} style={fieldStyle} />
                </Field>
              </div>
              <p className="text-xs mb-4" style={{ color: '#746C64' }}>
                {form.status === 'SOLD' ? 'All four figures are needed for a sold auction.' : 'Optional: the prices offered that the union refused.'}
              </p>
            </>
          )}
          <Field label="Notes" wide>
            <textarea rows={2} value={form.notes} onChange={e => set('notes', e.target.value)} placeholder="e.g. Postponed by the union" className={fieldClass} style={fieldStyle} />
          </Field>

          {error && (
            <div role="alert" className="mt-4 p-3 rounded-lg text-sm" style={{ backgroundColor: '#FEE2E2', color: '#991B1B' }}>{error}</div>
          )}
        </div>
        <div className="p-6 flex flex-wrap items-center justify-between gap-3" style={{ borderTop: '1px solid #E0D8CE' }}>
          <div>
            {canDelete &&
              (confirmingDelete ? (
                <span className="flex items-center gap-2 text-xs">
                  Delete this auction?
                  <button onClick={remove} disabled={saving} className="px-3 py-1.5 rounded text-white font-semibold" style={{ backgroundColor: '#991B1B' }}>Delete</button>
                  <button onClick={() => setConfirmingDelete(false)} className="px-3 py-1.5 rounded" style={{ border: '1px solid #E0D8CE' }}>Keep</button>
                </span>
              ) : (
                <button onClick={() => setConfirmingDelete(true)} className="text-xs underline" style={{ color: '#991B1B' }}>Delete auction…</button>
              ))}
          </div>
          <div className="flex gap-3">
            <button onClick={onClose} className="px-5 py-2.5 rounded text-sm" style={{ border: '1px solid #E0D8CE', color: '#3D3830' }}>
              Cancel
            </button>
            <button
              onClick={save}
              disabled={!canSave || saving}
              className="px-5 py-2.5 rounded text-white text-sm font-semibold"
              style={{ backgroundColor: '#1B3D2B', opacity: !canSave || saving ? 0.5 : 1, cursor: canSave ? 'pointer' : 'not-allowed' }}
            >
              {saving ? 'Saving…' : auction ? 'Save' : 'Add Auction'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
