/** Every admin section; each has its own address, `/admin/<section>`. */
export const ADMIN_SECTIONS = [
  'overview', 'verification', 'traders', 'catalogue', 'ongoing-auctions', 'upcoming-auctions', 'auction-history',
  'unions', 'quantity-sold', 'statistics', 'bulletins', 'exhibitions', 'claims', 'messages', 'announcements',
  'team', 'reports', 'users', 'settings',
] as const

/** `auctions` is only the sidebar group that holds the three auction screens. */
export type AdminSection = (typeof ADMIN_SECTIONS)[number] | 'auctions'
