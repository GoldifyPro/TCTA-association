import { HomeHeroData, EcosystemStat, MembershipBenefit, TeamMember, NewsArticle, Event, FaqItem, ServiceActivity, WhatWeDoService } from '../types/public'

export const HERO_DATA: HomeHeroData = {
  title: "Protecting Tanzania's Cashew Sector, So It Can Grow",
  subtitle: 'Serving farmers, traders, buyers, exporters, and regulatory authorities with collective representation and support.',
  callToAction: 'Become a Member',
  ctaLink: '/register',
  backgroundImages: [
    '/cahsnuts_image1.webp',
    '/cahsnuts_image3.jpg',
    '/cashenuts_image4.webp',
  ],
}

export const ECOSYSTEM_STATS: EcosystemStat[] = [
  { icon: 'users', label: 'Active Members', value: '1,245', description: 'Growing daily' },
  { icon: 'globe', label: 'Countries Reached', value: '12', description: 'Export markets' },
  { icon: 'checkmark', label: 'Issues Resolved', value: '892', description: 'Member support' },
]

export const MEMBERSHIP_BENEFITS: MembershipBenefit[] = [
  {
    title: 'Ecosystem Network',
    description: 'Connect with farmers, traders, buyers, exporters and industry partners to build relationships that strengthen the entire value chain.',
  },
  {
    title: 'Quality & Quantity Claims',
    description: 'Lodge claims on grading and weight through our One-Stop Centre. We pursue claims on behalf of members with authorities.',
  },
  {
    title: 'Warehouse & Fraud Protection',
    description: 'Report and resolve warehouse disputes and fraud cases collectively. No member faces these issues alone.',
  },
  {
    title: 'Exporter Vetting',
    description: 'Access our vetted network of exporters. Buyers and sellers work with reliable, verified partners.',
  },
  {
    title: 'Market Intelligence',
    description: 'Get access to market research, price trends, and season updates that help all ecosystem participants plan effectively.',
  },
  {
    title: 'Collective Advocacy',
    description: 'We represent ecosystem interests to government, regulatory authorities, and international stakeholders on issues that affect everyone.',
  },
]

export const TEAM_MEMBERS: TeamMember[] = [
  {
    id: 'tm-001',
    name: 'John Mwale',
    role: 'Executive Director',
    bio: 'Leading TCTA with 15+ years of experience in agricultural trade and ecosystem development.',
    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop',
    email: 'john@tcta.or.tz',
  },
  {
    id: 'tm-002',
    name: 'Sarah Kipchoge',
    role: 'Operations Manager',
    bio: 'Ensures smooth operations and quality member service delivery across all TCTA programs.',
    image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&h=400&fit=crop',
    email: 'sarah@tcta.or.tz',
  },
  {
    id: 'tm-003',
    name: 'David Hassan',
    role: 'Claims & Member Support',
    bio: 'Dedicated to resolving member issues and maintaining strong relationships with the ecosystem.',
    image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&h=400&fit=crop',
    email: 'david@tcta.or.tz',
  },
]

export const NEWS_ARTICLES: NewsArticle[] = [
  {
    id: 'news-001',
    title: 'TCTA One-Stop Centre Opens for the 2026 Cashew Season',
    category: 'TCTA News',
    date: 'September 2026',
    description: 'The TCTA One-Stop Centre in Mtwara is now operational for the 2026 cashew buying season.',
    content: 'Members can submit issues and claims through the member portal or by visiting the centre directly.',
    image: '1573555657105-47a0bb37c3ea',
    featured: true,
  },
  {
    id: 'news-002',
    title: 'Tanzania Cashew Board: Quality Standards Update for 2026',
    category: 'Regulatory',
    date: 'August 2026',
    description: 'The Tanzania Cashew Board has issued updated quality standards and grading specifications.',
    content: 'Members are advised to familiarise themselves with these updates before the season.',
    image: '1710141530542-f792450e736e',
  },
  {
    id: 'news-003',
    title: 'Cashew Market Overview: 2026 Season Outlook',
    category: 'Market Updates',
    date: 'August 2026',
    description: 'A summary of current market conditions and factors expected to influence the season.',
    content: 'Global demand remains strong with increased orders from Asian processing centers.',
    image: '1778079247396-9c0e01c83c8b',
  },
]

export const UPCOMING_EVENTS: Event[] = [
  {
    id: 'event-001',
    title: 'TCTA Member Assembly — 2026 Season Opening',
    type: 'conference',
    date: 'October 2026',
    location: 'Mtwara, Tanzania',
    description: 'Annual member assembly to discuss TCTA operations and plans for the season.',
    registrationLink: '/register-event',
  },
  {
    id: 'event-002',
    title: 'Member Orientation: One-Stop Centre & Services',
    type: 'training',
    date: 'October 2026',
    location: 'Mtwara, Tanzania',
    description: 'Orientation session for new members on how to use the One-Stop Centre.',
  },
  {
    id: 'event-003',
    title: 'Tanzania Cashew Industry Convention 2026',
    type: 'conference',
    date: 'November 2026',
    location: 'Dar es Salaam, Tanzania',
    description: 'Annual industry convention bringing together all ecosystem participants.',
  },
]

export const WHAT_WE_DO_SERVICES: WhatWeDoService[] = [
  {
    number: '01',
    title: 'Certificate of Clearance',
    description: 'We register ecosystem participants and issue the clearance certificate required for business licensing.',
  },
  {
    number: '02',
    title: 'Quality & Quantity Claims',
    description: 'Lodge claims on grading and weight at our office, and we pursue them on behalf of members.',
  },
  {
    number: '03',
    title: 'Warehouse & Fraud Cases',
    description: 'We help resolve warehouse disputes, and we report and follow up fraud collectively.',
  },
  {
    number: '04',
    title: 'Ecosystem Vetting',
    description: 'We vet participants so buyers and sellers can be confident they are working with reliable partners.',
  },
  {
    number: '05',
    title: 'Market Information',
    description: 'We share market research and season updates that help all ecosystem participants plan.',
  },
  {
    number: '06',
    title: 'A Collective Voice',
    description: 'We represent ecosystem interests to authorities and stakeholders on issues affecting all participants.',
  },
]

export const PROCESS_STEPS = [
  { step: '01', title: 'Member Submits Issue', desc: 'The member describes their issue and provides supporting details.' },
  { step: '02', title: 'TCTA Reviews', desc: 'The secretariat logs the issue and reviews the information provided.' },
  { step: '03', title: 'TCTA Follows Up', desc: 'TCTA engages with the relevant party on behalf of the member.' },
  { step: '04', title: 'Resolution', desc: 'The member is kept informed and the issue is followed through to conclusion.' },
]

export const COMPLIANCE_NOTES = [
  { text: 'TCTA receives and reviews member issues — we do not guarantee or promise specific outcomes.' },
  { text: 'Our role is to support, represent and advocate on behalf of members through proper channels.' },
  { text: 'TCTA does not have judicial or regulatory authority — we work within the existing framework.' },
  { text: 'The strength of TCTA\'s representation depends on the quality and completeness of information provided.' },
]

export const FAQS: FaqItem[] = [
  {
    id: 'faq-001',
    question: 'Who can become a member of TCTA?',
    answer: 'TCTA serves all participants in the cashew ecosystem — farmers, traders, buyers, exporters, and regulatory partners. Any registered business involved in cashew trading can apply.',
    category: 'membership',
  },
  {
    id: 'faq-002',
    question: 'What are the membership fees?',
    answer: 'Membership includes a registration fee and annual renewal fee. Contact our One-Stop Centre for current fee structure.',
    category: 'membership',
  },
  {
    id: 'faq-003',
    question: 'How do I lodge a claim?',
    answer: 'Members can lodge claims through the member portal or in person at the TCTA One-Stop Centre in Mtwara.',
    category: 'claims',
  },
  {
    id: 'faq-004',
    question: 'What is the One-Stop Centre?',
    answer: 'The One-Stop Centre is TCTA\'s physical office in Mtwara where members can submit issues, lodge claims, and access member services.',
    category: 'services',
  },
]

export const HOME_ABOUT_SECTION = {
  heading: 'Who We Are',
  intro: 'Formed by cashew traders, for all ecosystem participants.',
  history: 'TCTA Limited was founded in 2018 by a group of cashew traders based in Mtwara. What began as a trader advocacy group has grown into a comprehensive ecosystem service organization.',
  mission: 'We now serve farmers, traders, buyers, exporters, and regulatory authorities. Our mission is simple: support the entire cashew value chain so Tanzania\'s cashew sector can grow strong and sustainable.',
  values: [
    'Collective strength through unity',
    'Fair treatment for all ecosystem participants',
    'Transparent and accountable operations',
    'Professional member service',
    'Sustainable sector development',
  ],
}
