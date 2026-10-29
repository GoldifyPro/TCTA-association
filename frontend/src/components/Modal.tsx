import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'

const WIDTHS = {
  lg: 'bg-white rounded-lg max-w-lg w-full max-h-screen overflow-y-auto',
  '2xl': 'bg-white rounded-lg max-w-2xl w-full max-h-screen overflow-y-auto',
  '3xl': 'bg-white rounded-lg max-w-3xl w-full max-h-screen overflow-y-auto',
  '5xl': 'bg-white rounded-lg max-w-5xl w-full max-h-screen overflow-y-auto',
  // Nearly the whole window, for content that scrolls inside itself (the document viewer).
  full: 'bg-white rounded-xl max-w-6xl w-full h-full max-h-[56rem] flex flex-col overflow-hidden',
}

/**
 * The popup frame every dialog uses: a dimmed backdrop and a white panel. Clicking the backdrop or
 * pressing Esc closes it; keyboard focus moves into the panel when it opens and goes back to where it
 * was when it closes.
 */
export default function Modal({
  label,
  width = '2xl',
  onClose,
  children,
}: {
  /** What a screen reader announces, e.g. "Edit Event". */
  label: string
  width?: keyof typeof WIDTHS
  onClose: () => void
  children: ReactNode
}) {
  const panel = useRef<HTMLDivElement>(null)
  // The latest onClose, so the Esc listener doesn't have to be re-attached on every render.
  const close = useRef(onClose)
  useEffect(() => {
    close.current = onClose
  })

  useEffect(() => {
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null
    panel.current?.focus()
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close.current()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      previous?.focus()
    }
  }, [])

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: 'rgba(0,0,0,0.6)' }} onClick={onClose}>
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        tabIndex={-1}
        className={WIDTHS[width]}
        style={{ outline: 'none' }}
        onClick={e => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  )
}
