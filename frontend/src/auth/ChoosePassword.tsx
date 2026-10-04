import ChangePasswordForm from './ChangePasswordForm'
import { useAuth } from './useAuth'

/** Shown instead of the dashboard after signing in with a temporary password, until the member picks their own. */
export default function ChoosePassword() {
  const { logout } = useAuth()
  return (
    <div className="min-h-screen flex items-center justify-center px-4" style={{ backgroundColor: '#F7F5F0' }}>
      <div className="w-full max-w-md">
        <div className="bg-white rounded-xl p-8 shadow-lg" style={{ border: '1px solid #E5E0D8' }}>
          <div className="mb-6 text-center">
            <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: '#C49228' }}>
              Member Portal
            </p>
            <h1 className="text-2xl font-bold mb-2" style={{ fontFamily: 'Lora, Georgia, serif', color: '#0F2118' }}>
              Choose your password
            </h1>
            <p className="text-sm" style={{ color: '#746C64' }}>
              You signed in with a temporary password from TCTA. Please replace it with one only you know.
            </p>
          </div>
          <ChangePasswordForm submitLabel="Save and Continue" onDone={() => {}} />
          <button onClick={logout} className="mt-4 text-xs underline" style={{ color: '#746C64' }}>
            Sign out
          </button>
        </div>
      </div>
    </div>
  )
}
