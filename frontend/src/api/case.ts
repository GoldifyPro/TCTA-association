// The backend speaks snake_case (DRF default); the frontend uses camelCase.
// Keys are converted at the API boundary only.

const toCamelKey = (key: string) => key.replace(/_([a-z0-9])/g, (_, c: string) => c.toUpperCase())
const toSnakeKey = (key: string) => key.replace(/[A-Z]/g, c => `_${c.toLowerCase()}`)

function convertKeys(value: unknown, convert: (key: string) => string): unknown {
  if (Array.isArray(value)) return value.map(item => convertKeys(item, convert))
  if (value && typeof value === 'object' && Object.getPrototypeOf(value) === Object.prototype) {
    return Object.fromEntries(
      Object.entries(value).map(([key, v]) => [convert(key), convertKeys(v, convert)]),
    )
  }
  return value
}

export const camelizeKeys = (value: unknown) => convertKeys(value, toCamelKey)
export const snakeizeKeys = (value: unknown) => convertKeys(value, toSnakeKey)
