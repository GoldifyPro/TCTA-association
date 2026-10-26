/** Opens a window's history on its own (see `HistoryView`). */
export default function HistoryButton({ count, onClick }: { count: number; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="shrink-0 h-9 px-3 rounded-lg text-xs font-semibold flex items-center gap-1.5"
      style={{ border: '1px solid #C9BFB3', color: '#1B3D2B', backgroundColor: 'white' }}
    >
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
        <path d="M3 3v5h5" />
        <path d="M12 7v5l3 3" />
      </svg>
      History ({count})
    </button>
  )
}
