import { createContext, useContext } from 'react'
import type { ApplicationStatusInfo } from './api/types'
import type { AppStage, RegFormData } from './types'

export type CertificateState = {
  membershipCertIssued: boolean
  clearanceCertIssued: boolean
}

/** The application the visitor just submitted or looked up on the Application Status page. */
export type TrackedApplication = { info: ApplicationStatusInfo; email: string }

export type AppCtxType = {
  appStage: AppStage
  setAppStage: (s: AppStage) => void
  regData: RegFormData
  setRegData: (d: RegFormData) => void
  certificateState: CertificateState
  setCertificateState: (state: Partial<CertificateState>) => void
  memberCount: number
  trackedApplication: TrackedApplication | null
  setTrackedApplication: (application: TrackedApplication | null) => void
}

export const defaultRegData: RegFormData = {
  companyName: '',
  brelaNumber: '',
  tinNumber: '',
  location: '',
  contactPhone: '',
  contactEmail: '',
  directors: [{ name: '', contact: '' }],
  docs: {},
  files: {},
}

export const AppCtx = createContext<AppCtxType>({
  appStage: 'none',
  setAppStage: () => {},
  regData: defaultRegData,
  setRegData: () => {},
  certificateState: { membershipCertIssued: false, clearanceCertIssued: false },
  setCertificateState: () => {},
  memberCount: 1245,
  trackedApplication: null,
  setTrackedApplication: () => {},
})

export const useAppCtx = () => useContext(AppCtx)
