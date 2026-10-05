import type { ReactNode } from 'react'

/**
 * A labelled form field in the dashboards. `wide` spans both columns of a two-column grid from
 * medium screens up; `wide="always"` spans them on every screen size.
 */
export default function Field({ label, wide, children }: { label: string; wide?: boolean | 'always'; children: ReactNode }) {
  return (
    <label className={`block ${wide === 'always' ? 'col-span-2' : wide ? 'md:col-span-2' : ''}`}>
      <span className="block text-xs font-semibold mb-1" style={{ color: '#746C64' }}>{label}</span>
      {children}
    </label>
  )
}
