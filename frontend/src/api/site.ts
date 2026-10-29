import { useEffect, useSyncExternalStore } from 'react'
import { isLive } from '../config'
import { mockEmailStatus, mockMembersGroup, mockSiteSettings, mockUpdateMembersGroup, mockUpdateSiteSettings } from '../mocks/site'
import { apiRequest } from './client'
import type { EmailStatus, MembersGroup, SiteSettings } from './types'

// TCTA's contact details (footer, WhatsApp button) and the email status in Admin › Settings,
// all live with `siteSettings`.

/** Shown while the details load or if they can't be loaded: the backend's starting values. */
export const SITE_DEFAULTS: SiteSettings = {
  organizationName: 'TCTA Limited',
  contactEmail: 'info@tcta.co.tz',
  phone: '',
  whatsapp: '+255 757 123 456',
  address: 'P.O. Box 738\nMtwara, Tanzania',
  chairpersonName: '',
  secretaryName: '',
}

export function getSiteSettings(signal?: AbortSignal): Promise<SiteSettings> {
  if (!isLive('siteSettings')) return Promise.resolve(mockSiteSettings())
  return apiRequest<SiteSettings>('/site/', { signal, auth: false })
}

// One copy for the whole page, so the footer and the WhatsApp button share a request
// and show an admin's change at once.
let current: SiteSettings | null = isLive('siteSettings') ? null : mockSiteSettings()
let loading = false
const listeners = new Set<() => void>()

function publish(settings: SiteSettings) {
  current = settings
  listeners.forEach(listener => listener())
}

const snapshot = () => current

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** The website's contact details, or null until they have loaded. */
export function useSiteSettings(): SiteSettings | null {
  const settings = useSyncExternalStore(subscribe, snapshot, snapshot)
  useEffect(() => {
    if (current || loading) return
    loading = true
    getSiteSettings().then(publish, () => {
      loading = false
    })
  }, [])
  return settings
}

/** Admins edit the contact details from Settings. */
export async function updateSiteSettings(changes: Partial<SiteSettings>): Promise<SiteSettings> {
  const saved = isLive('siteSettings')
    ? await apiRequest<SiteSettings>('/site/', { method: 'PATCH', body: changes })
    : mockUpdateSiteSettings(changes)
  publish(saved)
  return saved
}

/** The members' WhatsApp group invite, kept apart from the public details: only paid-up members get it. */
export function getMembersGroup(signal?: AbortSignal): Promise<MembersGroup> {
  if (!isLive('siteSettings')) return Promise.resolve(mockMembersGroup())
  return apiRequest<MembersGroup>('/site/members-group/', { signal })
}

export function updateMembersGroup(changes: MembersGroup): Promise<MembersGroup> {
  if (!isLive('siteSettings')) return Promise.resolve(mockUpdateMembersGroup(changes))
  return apiRequest<MembersGroup>('/site/members-group/', { method: 'PATCH', body: changes })
}

export function getEmailStatus(signal?: AbortSignal): Promise<EmailStatus> {
  if (!isLive('siteSettings')) return Promise.resolve(mockEmailStatus())
  return apiRequest<EmailStatus>('/site/email/', { signal })
}

/** Sends a test email to the signed-in admin. Resolves with what happened; a failure throws its reason. */
export async function sendTestEmail(): Promise<string> {
  if (!isLive('siteSettings')) return 'Demo mode: no email was sent.'
  const { detail } = await apiRequest<{ detail: string }>('/site/email/test/', { method: 'POST' })
  return detail
}

/** The wa.me link for a number like "+255 757 123 456". */
export function whatsappLink(number: string): string {
  return `https://wa.me/${number.replace(/\D/g, '')}?text=Hello%20TCTA%2C%20I%20need%20assistance.`
}
