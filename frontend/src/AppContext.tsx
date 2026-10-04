import { useState } from 'react'
import type { ReactNode } from 'react'
import { AppCtx, defaultRegData } from './appState'
import type { CertificateState, TrackedApplication } from './appState'
import type { AppStage, RegFormData } from './types'

export function AppProvider({ children }: { children: ReactNode }) {
  const [appStage, setAppStage] = useState<AppStage>('none')
  const [regData, setRegData] = useState<RegFormData>(defaultRegData)
  const [trackedApplication, setTrackedApplication] = useState<TrackedApplication | null>(null)
  const [certificateState, setCertificateStateRaw] = useState<CertificateState>({
    membershipCertIssued: false,
    clearanceCertIssued: false,
  })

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
        certificateState,
        setCertificateState,
        memberCount: 1245,
        trackedApplication,
        setTrackedApplication,
      }}
    >
      {children}
    </AppCtx.Provider>
  )
}
