import { useState } from 'react'
import { ApiError } from '../api/client'
import { useAuth } from '../auth/useAuth'
import { isLive } from '../config'
import { DEMO_LOGIN_HINT } from '../mocks/auth'
import { useNav } from '../navigation'

/** `forMembers`: the member portal's login, which also points applicants to their application status. */
export default function Login({ forMembers = false }: { forMembers?: boolean }) {
  const { login } = useAuth()
  const navigate = useNav()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (submitting) return
    setError('')

    if (!email || !password) {
      setError('Please fill in all fields')
      return
    }

    if (!email.includes('@')) {
      setError('Please enter a valid email')
      return
    }

    setSubmitting(true)
    try {
      await login(email, password)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Login failed. Please try again.')
      setSubmitting(false)
    }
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
              <button type="button" onClick={() => navigate('forgot-password')} className="text-xs mt-2 underline" style={{ color: '#1B3D2B' }}>
                Forgot password?
              </button>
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

          {forMembers && (
            <p className="text-sm text-center mt-6" style={{ color: '#746C64' }}>
              Applied but not a member yet?{' '}
              <button onClick={() => navigate('app-status')} className="font-semibold underline" style={{ color: '#1B3D2B' }}>
                Check your application status
              </button>
            </p>
          )}

          {!isLive('auth') && DEMO_LOGIN_HINT && (
            <p className="text-xs text-center mt-6" style={{ color: '#746C64' }}>
              {DEMO_LOGIN_HINT}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
