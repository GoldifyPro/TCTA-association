import { createContext, useContext, useState } from 'react'
import type { ReactNode } from 'react'
import type { AppStage, RegFormData } from './types'

export type AnnouncementsTab = 'news' | 'events'

type CertificateState = {
  membershipCertIssued: boolean
  clearanceCertIssued: boolean
}

type AppCtxType = {
  appStage: AppStage
  setAppStage: (s: AppStage) => void
  regData: RegFormData
  setRegData: (d: RegFormData) => void
  announcementsTab: AnnouncementsTab
  setAnnouncementsTab: (t: AnnouncementsTab) => void
  certificateState: CertificateState
  setCertificateState: (state: Partial<CertificateState>) => void
  memberCount: number
  setMemberCount: (count: number) => void
}

const defaultRegData: RegFormData = {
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

const AppCtx = createContext<AppCtxType>({
  appStage: 'none',
  setAppStage: () => {},
  regData: defaultRegData,
  setRegData: () => {},
  announcementsTab: 'news',
  setAnnouncementsTab: () => {},
  certificateState: { membershipCertIssued: false, clearanceCertIssued: false },
  setCertificateState: () => {},
  memberCount: 1245,
  setMemberCount: () => {},
})

export const useAppCtx = () => useContext(AppCtx)

export function AppProvider({ children }: { children: ReactNode }) {
  const [appStage, setAppStage] = useState<AppStage>('none')
  const [regData, setRegData] = useState<RegFormData>(defaultRegData)
  const [announcementsTab, setAnnouncementsTab] = useState<AnnouncementsTab>('news')
  const [certificateState, setCertificateStateRaw] = useState<CertificateState>({
    membershipCertIssued: false,
    clearanceCertIssued: false,
  })
  const [memberCount, setMemberCount] = useState(1245)

  const setCertificateState = (state: Partial<CertificateState>) => {
    setCertificateStateRaw(prev => ({ ...prev, ...state }))
  }

  return (
    <AppCtx.Provider
      value={{
        appStage,
        setAppStage,
        regData,
        setRegData,
        announcementsTab,
        setAnnouncementsTab,
        certificateState,
        setCertificateState,
        memberCount,
        setMemberCount,
      }}
    >
      {children}
    </AppCtx.Provider>
  )
}
