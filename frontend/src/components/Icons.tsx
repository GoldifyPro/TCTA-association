import type { ReactNode } from 'react'

// Small stroke icons drawn in the text colour, so they look the same on every device (emoji don't).

function Icon({ size = 16, width = 2, children }: { size?: number; width?: number; children: ReactNode }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0">
      {children}
    </svg>
  )
}

export const CheckIcon = ({ size }: { size?: number }) => <Icon size={size} width={2.5}><path d="M5 12l5 5 9-10" /></Icon>
export const ChevronLeftIcon = () => <Icon><path d="M15 6l-6 6 6 6" /></Icon>
export const ChevronRightIcon = () => <Icon><path d="M9 6l6 6-6 6" /></Icon>
export const DownloadIcon = () => <Icon><path d="M12 4v11" /><path d="M7 10l5 5 5-5" /><path d="M5 20h14" /></Icon>
export const ExternalIcon = () => (
  <Icon><path d="M14 4h6v6" /><path d="M20 4l-9 9" /><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" /></Icon>
)
export const FileIcon = ({ size }: { size?: number }) => (
  <Icon size={size} width={1.5}><path d="M14 3H7a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V7z" /><path d="M14 3v4h4" /><path d="M9 13h6M9 17h4" /></Icon>
)
export const PaperclipIcon = () => (
  <Icon size={14}><path d="M21 11l-8.5 8.5a5 5 0 0 1-7-7L14 4a3.5 3.5 0 0 1 5 5l-8.5 8.5a2 2 0 0 1-3-3L15 7" /></Icon>
)
export const PhotoIcon = () => (
  <Icon size={14}><rect x="3" y="5" width="18" height="14" rx="2" /><circle cx="9" cy="10" r="2" /><path d="M21 16l-5-5-8 8" /></Icon>
)
export const WarningIcon = () => <Icon size={18}><path d="M12 3l9 16H3z" /><path d="M12 10v4M12 17h.01" /></Icon>
