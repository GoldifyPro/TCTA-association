/**
 * The last minute before an automatic sign-out. Not a popup on purpose: a form open underneath (and what
 * was typed in it) must not be closed by it.
 */
export default function IdleWarning({ secondsLeft, onStay }: { secondsLeft: number | null; onStay: () => void }) {
  if (secondsLeft === null) return null
  return (
    <div
      role="alert"
      className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-md bg-white rounded-lg p-4 flex flex-wrap items-center justify-between gap-3"
      style={{ border: '1px solid #E0D8CE', boxShadow: '0 8px 40px rgba(0,0,0,0.15)' }}
    >
      <p className="text-sm" style={{ color: '#3D3830' }}>
        You will be signed out in {secondsLeft} seconds because the page hasn&apos;t been used for a while.
      </p>
      <button onClick={onStay} className="px-4 py-2 rounded text-sm font-semibold text-white" style={{ backgroundColor: '#1B3D2B' }}>
        Stay signed in
      </button>
    </div>
  )
}
