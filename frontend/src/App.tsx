import { useState } from 'react'
import type { ComponentType } from 'react'
import { Navigate, Route, Routes } from 'react-router'
import { AppProvider } from './AppContext'
import { PAGE_PATHS, useCurrentPage, useNav } from './navigation'
import { useGlobalReveal } from './hooks/useGlobalReveal'
import type { Page } from './types'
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

const PUBLIC_PAGES: [Page, ComponentType][] = [
  ['home', Home],
  ['about', About],
  ['what-we-do', WhatWeDo],
  ['membership', Membership],
  ['team', Team],
  ['announcements', Announcements],
  ['news', News],
  ['events', Events],
  ['contact', Contact],
  ['register', Registration],
  ['app-status', ApplicationStatus],
  ['payment', PaymentScreen],
  ['membership-active', MembershipActive],
  ['verify', CertificateVerify],
]

const NO_LAYOUT: Page[] = ['dashboard', 'admin-dashboard']

export default function App() {
  const navigate = useNav()
  const page = useCurrentPage()
  const [isLoggedIn, setIsLoggedIn] = useState(() => localStorage.getItem('memberLoggedIn') === 'true')
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(() => localStorage.getItem('adminLoggedIn') === 'true')

  useGlobalReveal()

  const handleLogout = () => {
    localStorage.removeItem('memberLoggedIn')
    setIsLoggedIn(false)
    navigate('home')
  }

  const handleAdminLogout = () => {
    localStorage.removeItem('adminLoggedIn')
    localStorage.removeItem('adminEmail')
    setIsAdminLoggedIn(false)
    navigate('home')
  }

  const showLayout = !(page && NO_LAYOUT.includes(page))

  const login = (
    <Login
      onLogin={() => {
        setIsLoggedIn(true)
        if (page !== 'dashboard') navigate('dashboard')
      }}
      onAdminLogin={() => {
        setIsLoggedIn(true)
        setIsAdminLoggedIn(true)
        navigate('admin-dashboard')
      }}
    />
  )

  return (
    <AppProvider>
      <div className="min-h-screen" style={{ backgroundColor: '#F7F5F0', color: '#1A1714' }}>
        {showLayout && <Navbar currentPage={page} />}

        <Routes>
          {PUBLIC_PAGES.map(([key, PageComponent]) => (
            <Route key={key} path={PAGE_PATHS[key]} element={<PageComponent />} />
          ))}
          <Route
            path={PAGE_PATHS.dashboard}
            element={isLoggedIn ? <Dashboard onLogout={handleLogout} /> : login}
          />
          <Route
            path={PAGE_PATHS['admin-dashboard']}
            element={isAdminLoggedIn ? <AdminDashboard onLogout={handleAdminLogout} /> : login}
          />
          <Route path="*" element={<Navigate to={PAGE_PATHS.home} replace />} />
        </Routes>

        {showLayout && <Footer />}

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
    </AppProvider>
  )
}
