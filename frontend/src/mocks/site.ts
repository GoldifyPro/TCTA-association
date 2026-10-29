import type { EmailStatus, MembersGroup, SiteSettings } from '../api/types'
import { mockSigner } from './team'

// What the website shows today; the backend starts with the same values.
let demoSiteSettings: SiteSettings = {
  organizationName: 'TCTA Limited',
  contactEmail: 'info@tcta.co.tz',
  phone: '',
  whatsapp: '+255 757 123 456',
  address: 'P.O. Box 738\nMtwara, Tanzania',
  chairpersonName: '',
  secretaryName: '',
}

export function mockSiteSettings(): SiteSettings {
  return { ...demoSiteSettings, chairpersonName: mockSigner('CHAIRPERSON'), secretaryName: mockSigner('SECRETARY') }
}

export function mockUpdateSiteSettings(changes: Partial<SiteSettings>): SiteSettings {
  demoSiteSettings = { ...demoSiteSettings, ...changes }
  return mockSiteSettings()
}

let demoMembersGroup: MembersGroup = { membersGroupLink: 'https://chat.whatsapp.com/TCTADemoMembersGroup' }

export function mockMembersGroup(): MembersGroup {
  return demoMembersGroup
}

export function mockUpdateMembersGroup(changes: MembersGroup): MembersGroup {
  demoMembersGroup = { membersGroupLink: changes.membersGroupLink.trim() }
  return demoMembersGroup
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
