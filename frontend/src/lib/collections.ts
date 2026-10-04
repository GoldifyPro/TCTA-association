/**
 * `items` with `changes` applied by key. Changed items that aren't in `items` (newly created ones)
 * come first, in the order they appear in `changes`.
 */
export function mergeByKey<T>(items: T[], changes: T[], key: (item: T) => string): T[] {
  const changed = new Map(changes.map(item => [key(item), item]))
  const known = new Set(items.map(key))
  return [...changes.filter(item => !known.has(key(item))), ...items.map(item => changed.get(key(item)) ?? item)]
}

/** Adds or replaces `item` in a list of changes; a new item goes first. */
export function upsertByKey<T>(changes: T[], item: T, key: (item: T) => string): T[] {
  return changes.some(c => key(c) === key(item)) ? changes.map(c => (key(c) === key(item) ? item : c)) : [item, ...changes]
}

const byId = (item: { id: string }) => item.id

export function mergeById<T extends { id: string }>(items: T[], changes: T[]): T[] {
  return mergeByKey(items, changes, byId)
}

export function upsertById<T extends { id: string }>(changes: T[], item: T): T[] {
  return upsertByKey(changes, item, byId)
}
