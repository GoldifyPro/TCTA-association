export default function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { bg: string; color: string }> = {
    'Submitted': { bg: '#FAF0D4', color: '#7A5C10' },
    'Under Review': { bg: '#dbeafe', color: '#1d4ed8' },
    'In Progress': { bg: '#fef9c3', color: '#7A5C10' },
    'Resolved': { bg: '#C9E5D4', color: '#1B3D2B' },
    'ACTIVE': { bg: '#C9E5D4', color: '#1B3D2B' },
    'Uploaded': { bg: '#C9E5D4', color: '#1B3D2B' },
    'Paid': { bg: '#C9E5D4', color: '#1B3D2B' },
    'Pending': { bg: '#FAF0D4', color: '#7A5C10' },
  }
  const s = map[status] || { bg: '#F4F4F4', color: '#3D3830' }
  return (
    <span
      className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold"
      style={{ backgroundColor: s.bg, color: s.color }}
    >
      {status}
    </span>
  )
}
