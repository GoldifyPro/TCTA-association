import { formatDateLong } from '../../lib/format'

const now = new Date()

export const todayISO = [
  now.getFullYear(),
  String(now.getMonth() + 1).padStart(2, '0'),
  String(now.getDate()).padStart(2, '0'),
].join('-')

export const today = formatDateLong(todayISO)
