/**
 * `items` with `changes` applied by id. Changed items that aren't in `items` (newly created ones)
 * come first, in the order they appear in `changes`.
 */
export function mergeById<T extends { id: string }>(items: T[], changes: T[]): T[] {
  const changed = new Map(changes.map(item => [item.id, item]))
  const known = new Set(items.map(item => item.id))
  return [...changes.filter(item => !known.has(item.id)), ...items.map(item => changed.get(item.id) ?? item)]
}

/** Adds or replaces `item` in a list of changes; a new item goes first. */
export function upsertById<T extends { id: string }>(changes: T[], item: T): T[] {
  return changes.some(c => c.id === item.id) ? changes.map(c => (c.id === item.id ? item : c)) : [item, ...changes]
}
