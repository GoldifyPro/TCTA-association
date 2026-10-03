export type Page =
  | 'home' | 'about' | 'what-we-do' | 'membership' | 'team'
  | 'announcements' | 'news' | 'events' | 'contact'
  | 'register' | 'app-status' | 'payment' | 'membership-active'
  | 'verify'
  | 'dashboard'
  | 'admin-dashboard'

export type AppStage = 'none' | 'submitted' | 'approved' | 'paid' | 'active'

export interface Director {
  name: string
  contact: string
}

export interface RegFormData {
  companyName: string
  brelaNumber: string
  tinNumber: string
  location: string
  contactPhone: string
  contactEmail: string
  directors: Director[]
  /** Uploaded file name per required-document key, for display. */
  docs: Record<string, string>
  /** The selected files themselves (kept in memory until the application is submitted). */
  files: Record<string, File>
}
