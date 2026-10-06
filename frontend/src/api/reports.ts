import { isLive } from '../config'
import { mockReport } from '../mocks/overview'
import { apiBlob } from './client'

/** Feature key in VITE_LIVE_FEATURES. */
export const REPORTS_FEATURE = 'reports'

export type ReportKind = 'members' | 'sales' | 'auctions' | 'claims'

/** An Excel report for a season (members: everyone, whatever the season), with the file name to save it as. */
export async function downloadReport(kind: ReportKind, season: string): Promise<{ file: Blob; name: string }> {
  const title = `TCTA ${kind}${kind === 'members' ? '' : ` ${season.replace('/', '-')}`}`
  if (!isLive(REPORTS_FEATURE)) return { file: mockReport(kind, season), name: `${title}.csv` }
  return { file: await apiBlob(`/statistics/reports/${kind}/?season=${encodeURIComponent(season)}`), name: `${title}.xlsx` }
}
