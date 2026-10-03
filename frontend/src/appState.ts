import { createContext, useContext } from 'react'
import type { AppStage, RegFormData } from './types'

export type CertificateState = {
  membershipCertIssued: boolean
  clearanceCertIssued: boolean
}

export type AppCtxType = {
  appStage: AppStage
  setAppStage: (s: AppStage) => void
  regData: RegFormData
  setRegData: (d: RegFormData) => void
  certificateState: CertificateState
  setCertificateState: (state: Partial<CertificateState>) => void
  memberCount: number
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
})

export const useAppCtx = () => useContext(AppCtx)
