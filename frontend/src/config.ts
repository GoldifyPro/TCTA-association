/** Backend origin, e.g. `https://api.tcta.or.tz`. Empty means same origin. */
export const API_BASE_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '')

/**
 * Serve data and login from src/mocks instead of the backend. On unless
 * VITE_USE_MOCKS=false; when off, the mock modules are left out of the bundle.
 */
export const USE_MOCKS = import.meta.env.VITE_USE_MOCKS !== 'false'
