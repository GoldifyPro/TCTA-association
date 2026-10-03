export type Page =
  | 'home' | 'about' | 'what-we-do' | 'membership' | 'team'
  | 'announcements' | 'news' | 'events' | 'contact'
  | 'register' | 'app-status' | 'payment' | 'membership-active'
  | 'certificate-view' | 'verify'
  | 'login' | 'dashboard'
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
  docs: Record<string, string>
}
