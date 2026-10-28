import { useEffect, useState } from 'react'

/** Scrolled this far (px) before the button shows. */
const SHOW_AFTER = 400

/**
 * The floating "Back to top" arrow on the public pages, above the WhatsApp button. It appears once the
 * visitor has scrolled down, and scrolls smoothly (instantly for people who asked for less motion).
 */
export default function BackToTop() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const update = () => setVisible(window.scrollY > SHOW_AFTER)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])

  if (!visible) return null
  const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

  return (
    <button
      onClick={() => window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' })}
      aria-label="Back to top"
      title="Back to top"
      className="fixed z-40 w-11 h-11 rounded-full flex items-center justify-center text-white shadow-lg transition-transform hover:-translate-y-0.5"
      // Centred over the WhatsApp button (56px wide, 32px from the right and bottom), 12px above it.
      style={{ backgroundColor: '#1B3D2B', right: 38, bottom: 100 }}
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 19V5" />
        <path d="M5 12l7-7 7 7" />
      </svg>
    </button>
  )
}
