import { lazy, Suspense } from 'react'
import type { ComponentType } from 'react'
import { Navigate, Route, Routes } from 'react-router'
import { AppProvider } from './AppContext'
import { AuthProvider } from './auth/AuthContext'
import { useAuth } from './auth/useAuth'
import RequireRole from './auth/RequireRole'
import { PAGE_PATHS, useCurrentPage, useNav } from './navigation'
import { useGlobalReveal } from './hooks/useGlobalReveal'
import type { Page } from './types'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Home from './pages/Home'
import About from './pages/About'
import Membership from './pages/Membership'
import Team from './pages/Team'
import News from './pages/News'
import NewsArticle from './pages/NewsArticle'
import Bulletins from './pages/Bulletins'
import Events from './pages/Events'
import Contact from './pages/Contact'

// Dashboards are only reachable after login, and the application / payment / certificate pages are
// visited by few readers, so they load as separate chunks instead of with every page.
const Dashboard = lazy(() => import('./pages/Dashboard'))
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'))
const Registration = lazy(() => import('./pages/Registration'))
const ApplicationStatus = lazy(() => import('./pages/ApplicationStatus'))
const PaymentScreen = lazy(() => import('./pages/PaymentScreen'))
const MembershipActive = lazy(() => import('./pages/MembershipActive'))
const CertificateVerify = lazy(() => import('./pages/CertificateVerify'))
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'))
const ResetPassword = lazy(() => import('./pages/ResetPassword'))

const PUBLIC_PAGES: [Page, ComponentType][] = [
  ['home', Home],
  ['about', About],
  ['membership', Membership],
  ['team', Team],
  ['news', News],
  ['events', Events],
  ['bulletins', Bulletins],
  ['contact', Contact],
  ['register', Registration],
  ['app-status', ApplicationStatus],
  ['payment', PaymentScreen],
  ['membership-active', MembershipActive],
  ['verify', CertificateVerify],
  ['forgot-password', ForgotPassword],
  ['reset-password', ResetPassword],
]

const NO_LAYOUT: Page[] = ['dashboard', 'admin-dashboard', 'forgot-password', 'reset-password']

export default function App() {
  return (
    <AuthProvider>
      <AppProvider>
        <AppShell />
      </AppProvider>
    </AuthProvider>
  )
}

function AppShell() {
  const navigate = useNav()
  const page = useCurrentPage()
  const { logout } = useAuth()

  useGlobalReveal()

  const handleLogout = () => {
    logout()
    navigate('home')
  }

  const showLayout = !(page && NO_LAYOUT.includes(page))

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#F7F5F0', color: '#1A1714' }}>
      {showLayout && <Navbar currentPage={page} />}

      <Routes>
        {PUBLIC_PAGES.map(([key, PageComponent]) => (
          <Route
            key={key}
            path={PAGE_PATHS[key]}
            element={
              <Suspense fallback={<div className="min-h-screen" data-testid="page-loading" />}>
                <PageComponent />
              </Suspense>
            }
          />
        ))}
        <Route
          path={`${PAGE_PATHS.dashboard}/*`}
          element={
            <RequireRole role="MEMBER">
              <Suspense fallback={null}>
                <Dashboard onLogout={handleLogout} />
              </Suspense>
            </RequireRole>
          }
        />
        <Route
          path={`${PAGE_PATHS['admin-dashboard']}/*`}
          element={
            <RequireRole role="ADMIN">
              <Suspense fallback={null}>
                <AdminDashboard onLogout={handleLogout} />
              </Suspense>
            </RequireRole>
          }
        />
        <Route path={`${PAGE_PATHS.news}/:id`} element={<NewsArticle />} />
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
  )
}
