import { ApiError } from '../api/client'
import type { BulletinChanges, BulletinDraft, MarketBulletin } from '../api/types'
import { formatDateLong, formatNumber, seasonOf, todayISO } from '../lib/format'
import { mockCompletedAuctions } from './market'

const bulletin = (id: number, issueNumber: string, period: string, publishedOn: string, title: string, summary: string, status: MarketBulletin['status'] = 'PUBLISHED'): MarketBulletin => ({
  id,
  issueNumber,
  title,
  period,
  summary,
  content: '',
  status,
  publishedOn,
  pdfUrl: status === 'PUBLISHED' ? '#' : null,
  pdfName: status === 'PUBLISHED' ? `TCTA-market-bulletin-${issueNumber}.pdf` : '',
})

const bulletins: MarketBulletin[] = [
  bulletin(1, '12', 'September 2026', '2026-09-25', 'Cashew prices stabilise ahead of the new season', 'Global cashew kernel prices have stabilised. Demand from Asian processors remains strong, with more orders from Vietnam and India.'),
  bulletin(2, '11', 'August 2026', '2026-08-28', 'Export documentation and quality reminders', 'New export documentation requirements take effect on 1 October 2026, and W320 kernels must stay below 5% moisture.'),
  bulletin(3, '10', 'July 2026', '2026-07-30', 'Exchange rates and export margins', 'The shilling strengthened against major currencies in July, improving export margins for cashew traders.'),
  bulletin(4, '13', 'October 2026', '2026-10-05', 'October bulletin (draft)', 'Not on the website yet.', 'DRAFT'),
]

const newestFirst = (a: MarketBulletin, b: MarketBulletin) => b.publishedOn.localeCompare(a.publishedOn) || b.id - a.id

export const mockBulletins = () => bulletins.filter(b => b.status === 'PUBLISHED').sort(newestFirst)
export const mockAllBulletins = () => [...bulletins].sort(newestFirst)

export function mockSaveBulletin(id: number | null, changes: BulletinChanges, files: { pdf?: File | null; removePdf?: boolean }): MarketBulletin {
  if (!changes.title.trim()) throw new ApiError('Give the bulletin a title.', 400)
  if (!changes.summary.trim()) throw new ApiError('Write a short summary for the bulletin list.', 400)
  if (files.pdf && !files.pdf.name.toLowerCase().endsWith('.pdf')) throw new ApiError(`${files.pdf.name}: the bulletin must be a PDF.`, 400)
  const current = bulletins.find(b => b.id === id)
  const saved: MarketBulletin = {
    ...(current ?? { id: Math.max(0, ...bulletins.map(b => b.id)) + 1, pdfUrl: null, pdfName: '' }),
    ...changes,
    title: changes.title.trim(),
    summary: changes.summary.trim(),
  }
  if (files.removePdf) Object.assign(saved, { pdfUrl: null, pdfName: '' })
  if (files.pdf) Object.assign(saved, { pdfUrl: '#', pdfName: files.pdf.name })
  if (current) bulletins[bulletins.indexOf(current)] = saved
  else bulletins.push(saved)
  return saved
}

export function mockDeleteBulletin(id: number): void {
  const index = bulletins.findIndex(b => b.id === id)
  if (index !== -1) bulletins.splice(index, 1)
}

/** Like the backend's draft, from the sample auction results. */
export function mockBulletinDraft(): BulletinDraft {
  const today = todayISO()
  const season = seasonOf(today)
  const sold = mockCompletedAuctions().filter(a => a.status === 'SOLD' && a.soldTonnes !== null && a.averagePrice !== null)
  const title = `Cashew auctions: season ${season} so far`
  const period = `Season ${season}, to ${formatDateLong(today)}`
  if (sold.length === 0) return { title, period, summary: `No auction results have been recorded for the ${season} season yet.`, content: '' }
  const tonnes = sold.reduce((sum, a) => sum + (a.soldTonnes ?? 0), 0)
  const average = Math.round(sold.reduce((sum, a) => sum + (a.soldTonnes ?? 0) * (a.averagePrice ?? 0), 0) / tonnes)
  const highest = Math.max(...sold.map(a => a.highestPrice ?? 0))
  const lowest = Math.min(...sold.map(a => a.lowestPrice ?? Infinity))
  const byUnion = new Map<string, number>()
  for (const a of sold) byUnion.set(a.unionName, (byUnion.get(a.unionName) ?? 0) + (a.soldTonnes ?? 0))
  const rows = [...byUnion].sort((a, b) => b[1] - a[1])
  return {
    title,
    period,
    summary: `${sold.length} auctions sold ${formatNumber(tonnes)} tonnes of raw cashew nuts this season at an average of ${formatNumber(average)} TZS/kg (highest ${formatNumber(highest)}, lowest ${formatNumber(lowest)}). ${rows[0][0]} has sold the most so far.`,
    content: [`Season ${season} to ${formatDateLong(today)}`, '', `Tonnes sold: ${formatNumber(tonnes)}`, `Average price: ${formatNumber(average)} TZS/kg`, '', 'By union:', ...rows.map(([name, t]) => `${name}: ${formatNumber(t)} t`)].join('\n'),
  }
}
