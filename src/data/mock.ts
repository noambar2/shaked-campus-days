import type { Inst, PickedDate, Special, Student } from '@/types'

const FN = ['נועה', 'איתי', 'מאיה', 'יונתן', 'תמר', 'עומר', 'שירה', 'אלון', 'רוני', 'דניאל', 'הילה', 'אורי', 'ליה', 'נדב', 'יעל', 'עידו', 'אביגיל', 'רועי', 'מיכל', 'גיא']
const LN = ['כהן', 'לוי', 'מזרחי', 'פרץ', 'ביטון', 'אברהם', 'פרידמן', 'שפירא', 'אזולאי', 'דהן', 'גבאי', 'חדד', 'בן דוד', 'רוזן', 'קפלן', 'אוחיון', 'סעדה', 'וקנין']
const PRE = ['050', '052', '054', '053', '058']

/** Fake but stable students: `bog` of class יב and `tz` of class יא. */
function gen(inst: string, bog: number, tz: number, k: number): Student[] {
  const out: Student[] = []
  const n = bog + tz
  for (let i = 0; i < n; i++) {
    const tzNum = String(300000000 + (((k * 1000 + i + 1) * 48271) % 600000000))
    const ph = String(1000000 + (((i + 3) * (k + 11) * 7331) % 9000000))
    out.push({
      key: inst + '-' + i,
      tz: tzNum,
      fn: FN[(i * 7 + k) % 20],
      ln: LN[(i * 5 + k * 3) % 18],
      inst,
      cls: i < bog ? 'יב' : 'יא',
      num: String(1 + ((i + k) % 4)),
      phone: PRE[(i + k) % 5] + '-' + ph,
      note: '',
      dq: null,
    })
  }
  return out
}

export function mockStudents(): Student[] {
  const s = ([] as Student[]).concat(
    gen('i1', 60, 60, 1),
    gen('i2', 45, 45, 2),
    gen('i3', 35, 35, 3),
    gen('i4', 70, 40, 4),
    gen('i5', 26, 24, 5),
    gen('i6', 18, 22, 6),
  )
  s[11].dq = { reason: 'רשום במוסד אחר (כפילות)', note: 'מופיע גם ברשימת תיכון הדרים', by: 'office', byName: 'צוות הקבלה, אוניברסיטת שקד', at: '22.10.2026' }
  return s
}

export function mockSchoolStudents(seed = 9): Student[] {
  const s = gen('s' + seed, 6, 6, seed)
  s.forEach((x, i) => (x.cls = i % 2 ? 'יא' : 'יב'))
  s[3].tz = '31245678'
  s[7].phone = ''
  s[5].dq = { reason: 'לא תלמיד/ה יא או יב', note: '', by: 'office', byName: 'צוות הקבלה, אוניברסיטת שקד', at: '03.11.2026' }
  s[2].note = 'זקוק להנגשה — כיסא גלגלים'
  s[9].note = 'עולה חדש, מעדיף הסבר באנגלית'
  return s
}

const S = (d: string): PickedDate => ({ d, by: 'school' })
const L = (d: string): PickedDate => ({ d, by: 'office' })

export function mockInsts(): Inst[] {
  return [
    { id: 'i1', name: 'תיכון הדרים', code: '440123', part: true, status: 'done', note: 'נשמח שהתלמידים יגיעו בשעות הבוקר בלבד, בגלל מבחני מתכונת אחר הצהריים.', noteAt: '14.10.2026', upd: { by: 'office', at: '22.10.2026' }, dates: { bog: [S('2026-11-17'), S('2026-11-24'), L('2026-12-01')], tz: [S('2026-11-18'), S('2026-11-25'), S('2026-12-02')] } },
    { id: 'i2', name: 'מקיף אלון', code: '441087', part: true, status: 'done', note: '', upd: { by: 'school', at: '18.10.2026' }, dates: { bog: [S('2026-11-24'), S('2026-12-08'), S('2026-12-15')], tz: [S('2026-11-25'), S('2026-12-09'), S('2026-12-16')] } },
    { id: 'i3', name: 'אולפנת שירה', code: '442310', part: true, status: 'done', note: 'שתי הכיתות יגיעו יחד באוטובוס משותף, ולכן נעדיף שהתאריכים של בוגרות וצעירות יהיו באותו שבוע.', noteAt: '20.10.2026', upd: { by: 'school', at: '20.10.2026' }, dates: { bog: [S('2026-11-19'), S('2026-11-24'), S('2026-12-10')], tz: [S('2026-11-25'), S('2026-12-09'), S('2026-12-16'), S('2026-12-23')] } },
    { id: 'i4', name: 'תיכון נווה ים', code: '443502', part: true, status: 'done', note: '', upd: { by: 'school', at: '21.10.2026' }, dates: { bog: [S('2026-12-24'), S('2026-12-08')], tz: [S('2026-11-25'), S('2026-12-29'), S('2027-01-06')] } },
    { id: 'i5', name: 'מקיף רמות', code: '444218', part: true, status: 'progress', note: '', upd: null, dates: { bog: [], tz: [] } },
    { id: 'i6', name: 'תיכון שקד', code: '445731', part: true, status: 'progress', note: '', upd: null, dates: { bog: [], tz: [] } },
    { id: 'i7', name: 'ישיבת אור', code: '446095', part: false, status: 'none', note: '', upd: null, dates: { bog: [], tz: [] } },
    { id: 'i8', name: 'תיכון הגפן', code: '447640', part: true, status: 'none', note: '', upd: null, dates: { bog: [], tz: [] } },
  ]
}

export function mockSpecials(): Special[] {
  return [
    { d: '2026-11-19', desc: 'יום עיון לצוות הקבלה', quota: 0 },
    { d: '2026-12-08', desc: 'חנוכה — פעילות מצומצמת', quota: 60 },
    { d: '2026-12-24', desc: 'טקס חלוקת תארים', quota: 0 },
    { d: '2027-01-12', desc: 'ביקור נשיא האוניברסיטה', quota: 80 },
  ]
}
