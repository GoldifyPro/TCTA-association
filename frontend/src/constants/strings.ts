// UI Labels and Text - Single Source of Truth

export const NAVIGATION = {
  // Admin
  admin: {
    dashboard: 'Dashboard',
    verification: 'Document Verification',
    traders: 'Registered Traders',
    claims: 'Claims',
    catalogue: 'Sales Catalogue',
    auctions: 'Auctions',
    unions: 'Cooperative Unions',
    quantitySold: 'Quantity Sold',
    statistics: 'Statistics',
    bulletins: 'Marketing Bulletins',
    exhibitions: 'Exhibitions',
    announcements: 'Announcements',
    reports: 'Reports',
    users: 'User Management',
    settings: 'Settings',
  },
  // Member
  member: {
    account: 'Account',
    certificates: 'Certificates',
    profile: 'Profile',
    salesCatalogue: 'Sales Catalogue',
    auctions: 'Auctions',
    cooperativeUnions: 'Cooperative Unions',
    quantitySold: 'Quantity Sold',
    statistics: 'Statistics',
    marketingBulletin: 'Marketing Bulletin',
    exhibitions: 'Exhibitions',
    myClaims: 'My Claims',
  },
  // Public
  public: {
    home: 'Home',
    about: 'About',
    services: 'What We Do',
    membership: 'Membership',
    team: 'Team',
    news: 'News',
    events: 'Events',
    announcements: 'Announcements',
    contact: 'Contact',
  },
}

export const BUTTONS = {
  save: 'Save',
  cancel: 'Cancel',
  submit: 'Submit',
  delete: 'Delete',
  edit: 'Edit',
  view: 'View',
  close: 'Close',
  apply: 'Apply',
  reset: 'Reset',
  next: 'Next',
  previous: 'Previous',
  download: 'Download',
  upload: 'Upload',
  export: 'Export',
  import: 'Import',
  search: 'Search',
  filter: 'Filter',
  sort: 'Sort',
  addNew: '+ Add New',
  addAuction: '+ Add Auction',
  addMember: '+ Add Member',
  addUnion: '+ Add Union',
  exportList: '+ Export List',
  lodgeClaim: '+ Lodge Claim',
  newAnnouncement: '+ New Announcement',
  signOut: 'Sign Out',
  signIn: 'Sign In',
  registerNow: 'Register Now',
  becomeMember: 'Become a Member to Access Support',
  readMore: 'Read More',
  share: 'Share',
  archive: 'Archive',
  viewDetails: 'View Details',
  placeABid: 'Place Bid',
  viewAuction: 'View Auction',
}

export const LABELS = {
  // Form labels
  businessName: 'Business Name',
  email: 'Email',
  password: 'Password',
  phone: 'Phone',
  location: 'Location',
  status: 'Status',
  date: 'Date',
  joinDate: 'Join Date',
  type: 'Type',
  quantity: 'Quantity',
  price: 'Price',
  currentBid: 'Current Bid',
  finalPrice: 'Final Price',
  association: 'Association',
  members: 'Members',
  totalValue: 'Total Value',
  remaining: 'Remaining',
  volume: 'Volume',
  day: 'Day',
  trend: 'Trend',
  color: 'Color',

  // Member-specific
  memberId: 'Member ID',
  memberStatus: 'Member Status',
  contactPerson: 'Contact Person',
  businessPhone: 'Business Phone',
  businessEmail: 'Business Email',
  membershipCertificate: 'Membership Certificate',
  certificateOfClearance: 'Certificate of Clearance',
  certificateStatus: 'Certificate Status',

  // Admin-specific
  documentVerification: 'Document Verification',
  registeredTraders: 'Registered Traders',
  verification: 'Verification',
}

export const MESSAGES = {
  // Success messages
  success: 'Success!',
  savedSuccessfully: 'Saved successfully',
  deletedSuccessfully: 'Deleted successfully',
  uploadedSuccessfully: 'Uploaded successfully',
  submittedSuccessfully: 'Submitted successfully',

  // Error messages
  error: 'Error',
  errorOccurred: 'An error occurred',
  pleaseCheckFields: 'Please check all required fields',
  tryAgain: 'Please try again',

  // Loading
  loading: 'Loading...',
  processing: 'Processing...',

  // Empty state
  noData: 'No data available',
  noResults: 'No results found',

  // Status messages
  active: 'Active',
  inactive: 'Inactive',
  pending: 'Pending',
  approved: 'Approved',
  rejected: 'Rejected',
  underReview: 'Under Review',
  inProgress: 'In Progress',
  resolved: 'Resolved',
  submitted: 'Submitted',

  // Certificate messages
  certificateNotIssued: 'Certificate not yet issued',
  certificateExpired: 'Certificate has expired',
  completeMembershipPayments: 'Complete your membership payments to generate certificates',
}

export const HEADINGS = {
  // Dashboard
  adminOverview: 'Admin Overview',
  memberOverview: 'Member Overview',
  statistics: 'Statistics',

  // Sections
  marketShare: 'Market Share by Association',
  monthlySalesTrend: 'Monthly Sales Trend (2026)',
  quantitySold: 'Quantity Sold',
  cooperativeUnions: 'Cooperative Unions',
  upcomingAuctions: 'Upcoming Auctions',
  auctionHistory: 'Auction History',
  ongoingAuctions: 'Ongoing Auctions',

  // Public
  whoWeAre: 'Who We Are',
  ourMission: 'Our Mission',
  ourServices: 'Our Services',
  howWeHelp: 'How TCTA Helps',
  ourTeam: 'Our Team',
  latestNews: 'Latest News',
  upcomingEvents: 'Upcoming Events',
}

export const PLACEHOLDERS = {
  search: 'Search...',
  enterEmail: 'Enter your email',
  enterPassword: 'Enter password',
  enterBusinessName: 'Enter business name',
  enterPhone: 'Enter phone number',
  enterMessage: 'Enter your message',
}

export const TITLES = {
  loginPage: 'Member Login',
  adminLoginPage: 'Admin Login',
  registerPage: 'Member Registration',
  applicationStatusPage: 'Application Status',
  membershipPage: 'Membership',
  homePage: 'Home',
  aboutPage: 'About TCTA',
  teamPage: 'Our Team',
  newsPage: 'News & Updates',
  eventsPage: 'Events',
  contactPage: 'Contact Us',
}

export const DESCRIPTIONS = {
  memberPortal: 'Member Portal',
  adminPortal: 'Admin Portal',
  ecosystem: 'Service to farmers, traders, buyers, exporters, and regulatory authorities',
}
