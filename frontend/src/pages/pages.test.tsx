import type { ComponentType } from 'react'
import { describe, expect, it } from 'vitest'
import { render } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import About from './About'
import AdminDashboard from './AdminDashboard'
import Announcements from './Announcements'
import ApplicationStatus from './ApplicationStatus'
import CertificateVerify from './CertificateVerify'
import Contact from './Contact'
import Dashboard from './Dashboard'
import Events from './Events'
import Home from './Home'
import Login from './Login'
import Membership from './Membership'
import MembershipActive from './MembershipActive'
import News from './News'
import PaymentScreen from './PaymentScreen'
import Registration from './Registration'
import Team from './Team'
import WhatWeDo from './WhatWeDo'

const noop = () => {}

const pages: [string, ComponentType][] = [
  ['Home', Home],
  ['About', About],
  ['WhatWeDo', WhatWeDo],
  ['Membership', Membership],
  ['Team', Team],
  ['Announcements', Announcements],
  ['News', News],
  ['Events', Events],
  ['Contact', Contact],
  ['Registration', Registration],
  ['ApplicationStatus', ApplicationStatus],
  ['PaymentScreen', PaymentScreen],
  ['MembershipActive', MembershipActive],
  ['CertificateVerify', CertificateVerify],
  ['Login', () => <Login onLogin={noop} />],
  ['Dashboard', Dashboard],
  ['AdminDashboard', AdminDashboard],
]

describe('pages render without crashing', () => {
  it.each(pages)('%s', (_name, Page) => {
    const { container } = render(<Page />, { wrapper: MemoryRouter })
    expect(container.textContent?.trim().length).toBeGreaterThan(0)
  })
})
