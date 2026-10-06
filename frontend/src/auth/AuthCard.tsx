import type { ReactNode } from 'react'

/** The centred card the login, forgot-password and set-password pages share. */
export function AuthCard({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <div className="min-h-screen flex items-center justify-center px-4" style={{ backgroundColor: '#F7F5F0' }}>
      <div className="w-full max-w-md">
        <div className="bg-white rounded-xl p-8 shadow-lg" style={{ border: '1px solid #E5E0D8' }}>
          <div className="mb-8 text-center">
            <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: '#C49228' }}>
              TCTA Portal
            </p>
            <h1 className="text-3xl font-bold mb-2" style={{ fontFamily: 'Lora, Georgia, serif', color: '#0F2118' }}>
              {title}
            </h1>
            <p className="text-sm" style={{ color: '#746C64' }}>{subtitle}</p>
          </div>
          {children}
        </div>
      </div>
    </div>
  )
}
