import type { Group, PickedDate, RemovedDate, Special } from '@/types'

export const WDN = ['א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ש']
export const MONTHS = [
  { y: 2026, m: 10, label: 'נובמבר 2026' },
  { y: 2026, m: 11, label: 'דצמבר 2026' },
  { y: 2027, m: 0, label: 'ינואר 2027' },
  { y: 2027, m: 1, label: 'פברואר 2027' },
]
export const GROUP_LABEL: Record<Group, string> = { bog: 'בוגרים', tz: 'צעירים' }
export const GROUP_CLS: Record<Group, 'יב' | 'יא'> = { bog: 'יב', tz: 'יא' }

export const pad = (n: number) => (n < 10 ? '0' : '') + n
const parts = (iso: string) => iso.split('-').map(Number)
export const dow = (iso: string) => {
  const [y, m, d] = parts(iso)
  return new Date(y, m - 1, d).getDay()
}
export const ddmm = (iso: string) => {
  const p = iso.split('-')
  return p[2] + '.' + p[1]
}
export const full = (iso: string) => {
  const p = iso.split('-')
  return p[2] + '.' + p[1] + '.' + p[0]
}
export const shortDate = (iso: string) => ddmm(iso) + '.' + iso.slice(2, 4)
export const dayLabel = (iso: string) => WDN[dow(iso)] + '׳ ' + shortDate(iso)
export const dayName = (iso: string) => 'יום ' + WDN[dow(iso)] + '׳'
export const officeTip = (x: { from?: string; at?: string }) =>
  (x.from ? 'נבחר ע״י האוניברסיטה במקום ' + full(x.from) : 'נערך ע״י האוניברסיטה') + (x.at ? ' בתאריך ' + x.at : '')
export const removedTip = (x: { at?: string }) => 'הוסר ע״י האוניברסיטה' + (x.at ? ' בתאריך ' + x.at : '')
/** Removed dates that no current date has replaced yet, in removal order. */
export const openRemoved = (dates: PickedDate[], removed: RemovedDate[]) => removed.filter(r => !dates.some(x => x.from === r.d))

export const specialMap = (specials: Special[]) => {
  const m: Record<string, Special> = {}
  specials.forEach(s => (m[s.d] = s))
  return m
}

export const nowStamp = () => {
  const d = new Date()
  return pad(d.getDate()) + '.' + pad(d.getMonth() + 1) + '.' + d.getFullYear() + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes())
}
