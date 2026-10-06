/** Backend origin, e.g. `https://api.tcta.co.tz`. Empty means same origin. */
export const API_BASE_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '')

/** VITE_USE_MOCKS=false: every feature calls the backend and src/mocks is stripped from the build. */
export const MOCKS_DISABLED = import.meta.env.VITE_USE_MOCKS === 'false'

const LIVE_FEATURES = new Set(
  (import.meta.env.VITE_LIVE_FEATURES ?? '')
    .split(',')
    .map(feature => feature.trim())
    .filter(Boolean),
)

/**
 * Whether a feature calls the backend instead of using sample data: `auth`,
 * `applications`, or any key of `RESOURCES` (e.g. `myProfile`, `myClaims`).
 * Live when mocks are disabled entirely or the feature is listed in VITE_LIVE_FEATURES.
 */
export function isLive(feature: string): boolean {
  return MOCKS_DISABLED || LIVE_FEATURES.has(feature)
}
