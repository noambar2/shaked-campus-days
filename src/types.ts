export type Group = 'bog' | 'tz'
export type Cls = 'יא' | 'יב'
export type Gender = 'm' | 'f'
export type InstStatus = 'done' | 'progress' | 'none'

export interface Disqualify {
  reason: string
  note: string
  by: 'office'
  byName: string
  at: string
}

export interface Student {
  key: string
  tz: string
  fn: string
  ln: string
  gender?: Gender
  inst: string
  cls: Cls
  num: string
  age17Date?: string
  phone: string
  note: string
  dq: Disqualify | null
}

export interface PickedDate {
  d: string // ISO yyyy-mm-dd
  by: 'school' | 'office'
  at?: string
  /** The removed date this one replaced. */
  from?: string
}

export interface Inst {
  id: string
  name: string
  code: string
  part: boolean
  status: InstStatus
  note: string
  noteAt?: string
  upd: { by: 'school' | 'office'; at: string } | null
  dates: Record<Group, PickedDate[]>
  /** How many dates each group may pick (set by the office, default 3). */
  maxDates: Record<Group, number>
  removed?: Partial<Record<Group, RemovedDate[]>>
}

/** A saved date the office removed; it shows as removed until a newer date replaces it (see PickedDate.from). */
export interface RemovedDate {
  d: string
  at: string
  /** The entry as it was, so picking the date again restores it unchanged. */
  prev: PickedDate
}

export interface Special {
  d: string
  desc: string
  quota: number // 0 = blocked
}
