/** A small gold count next to a menu item (e.g. claims waiting for a reply). Hidden when zero. */
export default function CountBadge({ count, className = 'ml-auto' }: { count?: number; className?: string }) {
  if (!count) return null
  return (
    <span
      data-testid="count-badge"
      // The count is decoration on the menu item; keeping it out of the button's accessible name.
      aria-hidden="true"
      className={`${className} text-xs font-semibold px-2 py-0.5 rounded-full leading-none`}
      style={{ backgroundColor: '#C49228', color: 'white' }}
    >
      {count}
    </span>
  )
}
