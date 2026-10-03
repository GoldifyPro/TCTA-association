export interface HomeHeroData {
  title: string
  subtitle: string
  callToAction: string
  ctaLink: string
  backgroundImages: string[]
}

export interface EcosystemStat {
  icon: string
  label: string
  value: string
  description: string
}

export interface MembershipBenefit {
  title: string
  description: string
  icon?: string
}

export interface TeamMember {
  id: string
  name: string
  role: string
  bio: string
  image: string
  email?: string
  phone?: string
}

export interface NewsArticle {
  id: string
  title: string
  category: string
  date: string
  description: string
  content: string
  image: string
  featured?: boolean
}

export interface Event {
  id: string
  title: string
  type: 'conference' | 'training' | 'meeting' | 'workshop'
  date: string
  time?: string
  location: string
  description: string
  image?: string
  registrationLink?: string
}

export interface ContactFormData {
  name: string
  email: string
  phone: string
  subject: string
  message: string
  category: 'inquiry' | 'support' | 'partnership' | 'complaint'
}

export interface FaqItem {
  id: string
  question: string
  answer: string
  category: string
}

export interface ServiceActivity {
  number: string
  title: string
  description: string
  icon?: string
}

export interface WhatWeDoService {
  number: string
  title: string
  description: string
}

export interface ProcessStep {
  step: string
  title: string
  description: string
}

export interface ComplianceNote {
  icon?: string
  text: string
}
