import { formatDateLong, todayISO as localTodayISO } from '../../lib/format'

export const todayISO = localTodayISO()

export const today = formatDateLong(todayISO)
