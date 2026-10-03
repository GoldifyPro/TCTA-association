import { useState } from 'react'
import { useNav } from '../App'

const ADMIN_CREDENTIALS = {
  email: 'admin@tcta.or.tz',
  password: 'admin123'
}

export default function Login({ onLogin, onAdminLogin }: { onLogin: () => void; onAdminLogin?: () => void }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!email || !password) {
      setError('Please fill in all fields')
      return
    }

    if (!email.includes('@')) {
      setError('Please enter a valid email')
      return
    }

    // Check if admin credentials
    if (email === ADMIN_CREDENTIALS.email && password === ADMIN_CREDENTIALS.password) {
      localStorage.setItem('memberLoggedIn', 'true')
      localStorage.setItem('adminLoggedIn', 'true')
      localStorage.setItem('adminEmail', email)
      onAdminLogin?.()
      return
    }

    // Regular member login
    localStorage.setItem('memberLoggedIn', 'true')
    onLogin()
  }

  return (
    <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#F7F5F0' }}>
      <div className="w-full max-w-md">
        <div className="bg-white rounded-xl p-8 shadow-lg" style={{ border: '1px solid #E5E0D8' }}>
          <div className="mb-8 text-center">
            <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: '#C49228' }}>
              Member Portal
            </p>
            <h1 className="text-3xl font-bold mb-2" style={{ fontFamily: 'Lora, Georgia, serif', color: '#0F2118' }}>
              Login
            </h1>
            <p className="text-sm" style={{ color: '#746C64' }}>
              Access your TCTA member dashboard
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: '#0F2118' }}>
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-4 py-2 rounded-lg border"
                style={{ borderColor: '#E5E0D8', color: '#0F2118' }}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: '#0F2118' }}>
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full px-4 py-2 rounded-lg border"
                style={{ borderColor: '#E5E0D8', color: '#0F2118' }}
              />
            </div>

            {error && (
              <div className="p-3 rounded-lg text-sm" style={{ backgroundColor: '#FEE2E2', color: '#991B1B' }}>
                {error}
              </div>
            )}

            <button
              type="submit"
              className="w-full py-2 rounded-lg font-semibold text-white transition-colors mt-6"
              style={{ backgroundColor: '#0F2118' }}
              onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#1B3D2B')}
              onMouseLeave={e => (e.currentTarget.style.backgroundColor = '#0F2118')}
            >
              Login
            </button>
          </form>

          <p className="text-xs text-center mt-6" style={{ color: '#746C64' }}>
            Demo Member: Any email/password | Admin: admin@tcta.or.tz / admin123
          </p>
        </div>
      </div>
    </div>
  )
}
