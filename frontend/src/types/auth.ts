export type UserRole = 'admin' | 'member' | 'public' | 'guest'

export interface User {
  id: string
  email: string
  role: UserRole
  name?: string
  businessName?: string
  isAuthenticated: boolean
}

export interface LoginCredentials {
  email: string
  password: string
  rememberMe?: boolean
}

export interface RegistrationData {
  businessName: string
  businessType: string
  location: string
  contactPerson: string
  businessPhone: string
  businessEmail: string
  tinNumber: string
  businessLicense: string
  directorId: string
  acceptTerms: boolean
}

export interface ApplicationStatus {
  id: string
  applicationDate: string
  status: 'submitted' | 'under_review' | 'approved' | 'rejected'
  stage: 'registration' | 'verification' | 'completed'
  documents: DocumentStatus[]
  notes?: string
}

export interface DocumentStatus {
  name: string
  status: 'uploaded' | 'verified' | 'rejected'
  uploadDate?: string
  feedback?: string
}

export interface MembershipPayment {
  type: 'registration_fee' | 'annual_fee'
  amount: number
  currency: string
  status: 'pending' | 'completed' | 'failed'
  dueDate: string
  paidDate?: string
  transactionId?: string
}
