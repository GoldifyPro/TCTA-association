import type { EmailStatus, SiteSettings } from '../api/types'

// What the website shows today; the backend starts with the same values.
let demoSiteSettings: SiteSettings = {
  organizationName: 'TCTA Limited',
  contactEmail: 'info@tcta.co.tz',
  phone: '',
  whatsapp: '+255 757 123 456',
  address: 'P.O. Box 738\nMtwara, Tanzania',
}

export function mockSiteSettings(): SiteSettings {
  return demoSiteSettings
}

export function mockUpdateSiteSettings(changes: Partial<SiteSettings>): SiteSettings {
  demoSiteSettings = { ...demoSiteSettings, ...changes }
  return demoSiteSettings
}

export function mockEmailStatus(): EmailStatus {
  return {
    delivery: 'SMTP',
    host: 'mail.tcta.co.tz',
    port: 587,
    security: 'TLS',
    username: 'info@tcta.co.tz',
    fromEmail: 'TCTA <info@tcta.co.tz>',
    notifyEmails: ['info@tcta.co.tz'],
    linksTo: 'https://tcta.co.tz',
  }
}
