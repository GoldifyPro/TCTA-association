import { useState, createContext, useContext, useCallback, useEffect } from 'react'
import { useGlobalReveal } from './hooks/useGlobalReveal'
import type { Page, AppStage, RegFormData } from './types'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Home from './pages/Home'
import About from './pages/About'
import WhatWeDo from './pages/WhatWeDo'
import Membership from './pages/Membership'
import Team from './pages/Team'
import Announcements from './pages/Announcements'
import News from './pages/News'
import Events from './pages/Events'
import Contact from './pages/Contact'
import Registration from './pages/Registration'
import ApplicationStatus from './pages/ApplicationStatus'
import PaymentScreen from './pages/PaymentScreen'
import MembershipActive from './pages/MembershipActive'
import CertificateVerify from './pages/CertificateVerify'
import Dashboard from './pages/Dashboard'
import Login from './pages/Login'
import AdminDashboard from './pages/AdminDashboard'

export const NavCtx = createContext<(page: Page) => void>(() => {})
export const useNav = () => useContext(NavCtx)

export type AnnouncementsTab = 'news' | 'events'

type AppCtxType = {
  appStage: AppStage
  setAppStage: (s: AppStage) => void
  regData: RegFormData
  setRegData: (d: RegFormData) => void
  announcementsTab: AnnouncementsTab
  setAnnouncementsTab: (t: AnnouncementsTab) => void
  certificateState: {
    membershipCertIssued: boolean
    clearanceCertIssued: boolean
  }
  setCertificateState: (state: { membershipCertIssued?: boolean; clearanceCertIssued?: boolean }) => void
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
}

export const AppCtx = createContext<AppCtxType>({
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

const NO_LAYOUT: Page[] = ['dashboard', 'admin-dashboard']

export default function App() {
  const [page, setPage] = useState<Page>('home')
  const [appStage, setAppStage] = useState<AppStage>('none')
  const [regData, setRegData] = useState<RegFormData>(defaultRegData)
  const [announcementsTab, setAnnouncementsTab] = useState<AnnouncementsTab>('news')
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false)
  const [certificateState, setCertificateState] = useState({ membershipCertIssued: false, clearanceCertIssued: false })
  const [memberCount, setMemberCount] = useState(1245)

  useGlobalReveal()

  useEffect(() => {
    const checkAdminPath = () => {
      const currentPath = window.location.pathname
      if (currentPath.includes('/admin')) {
        localStorage.setItem('adminLoggedIn', 'true')
        localStorage.setItem('adminEmail', 'admin@tcta.or.tz')
        setIsAdminLoggedIn(true)
        setIsLoggedIn(true)
        setPage('admin-dashboard')
        return true
      }
      return false
    }

    if (checkAdminPath()) return

    const loggedIn = localStorage.getItem('memberLoggedIn') === 'true'
    setIsLoggedIn(loggedIn)
    const adminLoggedIn = localStorage.getItem('adminLoggedIn') === 'true'
    setIsAdminLoggedIn(adminLoggedIn)

    // Listen for URL changes
    const handlePopState = () => {
      checkAdminPath()
    }
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  const navigate = useCallback((p: Page) => {
    setPage(p)
    setTimeout(() => window.scrollTo({ top: 0, behavior: 'smooth' }), 0)
  }, [])

  const handleLogout = () => {
    localStorage.removeItem('memberLoggedIn')
    setIsLoggedIn(false)
    setPage('home')
  }

  const handleAdminLogout = () => {
    localStorage.removeItem('adminLoggedIn')
    localStorage.removeItem('adminEmail')
    setIsAdminLoggedIn(false)
    setPage('home')
  }

  const isDashboard = NO_LAYOUT.includes(page)
  const showLogin = page === 'dashboard' && !isLoggedIn
  const showAdminDashboard = page === 'admin-dashboard' && isAdminLoggedIn

  const handleSetCertificateState = (state: { membershipCertIssued?: boolean; clearanceCertIssued?: boolean }) => {
    setCertificateState(prev => ({ ...prev, ...state }))
  }

  return (
    <NavCtx.Provider value={navigate}>
      <AppCtx.Provider value={{ appStage, setAppStage, regData, setRegData, announcementsTab, setAnnouncementsTab, certificateState, setCertificateState: handleSetCertificateState, memberCount, setMemberCount }}>
        <div className="min-h-screen" style={{ backgroundColor: '#F7F5F0', color: '#1A1714' }}>
          {!isDashboard && <Navbar currentPage={page} />}

          {showLogin && <Login onLogin={() => { setIsLoggedIn(true); setPage('dashboard') }} onAdminLogin={() => { setIsAdminLoggedIn(true); setPage('admin-dashboard') }} />}

          {page === 'admin-dashboard' && isAdminLoggedIn && <AdminDashboard onLogout={handleAdminLogout} />}

          {page === 'home' && <Home />}
          {page === 'about' && <About />}
          {page === 'what-we-do' && <WhatWeDo />}
          {page === 'membership' && <Membership />}
          {page === 'team' && <Team />}
          {page === 'announcements' && <Announcements />}
          {page === 'news' && <News />}
          {page === 'events' && <Events />}
          {page === 'contact' && <Contact />}
          {page === 'register' && <Registration />}
          {page === 'app-status' && <ApplicationStatus />}
          {page === 'payment' && <PaymentScreen />}
          {page === 'membership-active' && <MembershipActive />}
          {page === 'verify' && <CertificateVerify />}
          {page === 'dashboard' && isLoggedIn && <Dashboard onLogout={handleLogout} />}

          {!isDashboard && <Footer />}

          {/* Floating WhatsApp Button */}
          <a
            href="https://wa.me/255757123456?text=Hello%20TCTA%2C%20I%20need%20assistance."
            target="_blank"
            rel="noopener noreferrer"
            className="fixed bottom-8 right-8 z-40 rounded-full w-20 h-20 flex items-center justify-center text-5xl shadow-xl transition-all hover:scale-110"
            style={{ backgroundColor: '#25D366' }}
            title="Chat with us on WhatsApp"
          >
            <span>💬</span>
          </a>
        </div>
      </AppCtx.Provider>
    </NavCtx.Provider>
  )
}
