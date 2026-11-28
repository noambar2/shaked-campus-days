import type { Inst, PickedDate, Special, Student } from '@/types'

const FN = ['נועה', 'איתי', 'מאיה', 'יונתן', 'תמר', 'עומר', 'שירה', 'אלון', 'רוני', 'דניאל', 'הילה', 'אורי', 'ליה', 'נדב', 'יעל', 'עידו', 'אביגיל', 'רועי', 'מיכל', 'גיא']
const LN = ['כהן', 'לוי', 'מזרחי', 'פרץ', 'ביטון', 'אברהם', 'פרידמן', 'שפירא', 'אזולאי', 'דהן', 'גבאי', 'חדד', 'בן דוד', 'רוזן', 'קפלן', 'אוחיון', 'סעדה', 'וקנין']
const PRE = ['050', '052', '054', '053', '058']
const MOCK_AGE_17_DATES = ['15.01.2027', '02.02.2027', '18.02.2027', '07.03.2027', '22.03.2027', '09.04.2027', '26.04.2027', '12.05.2027']

/** Fake but stable students: `bog` of class יב and `tz` of class יא. FN alternates female/male names. */
function gen(inst: string, bog: number, tz: number, k: number): Student[] {
  const out: Student[] = []
  const n = bog + tz
  for (let i = 0; i < n; i++) {
    const tzNum = String(300000000 + (((k * 1000 + i + 1) * 48271) % 600000000))
    const ph = String(1000000 + (((i + 3) * (k + 11) * 7331) % 9000000))
    // אולפנת שירה is a girls' school
    const fi = inst === 'i3' ? ((i * 7 + k) % 10) * 2 : (i * 7 + k) % 20
    out.push({
      key: inst + '-' + i,
      tz: tzNum,
      fn: FN[fi],
      ln: LN[(i * 5 + k * 3) % 18],
      gender: fi % 2 ? 'm' : 'f',
      inst,
      cls: i < bog ? 'יב' : 'יא',
      num: String(1 + ((i + k) % 4)),
      age17Date: MOCK_AGE_17_DATES[(i + k) % MOCK_AGE_17_DATES.length],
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
    // big schools that can't fit a group in one day even with the tolerance, so they get split
    gen('i9', 150, 50, 7),
    gen('i10', 40, 160, 8),
  )
  s[0].note = 'יש לוודא את פרטי ההגעה מול רכזת השכבה'
  s[1].note = 'המוסד ביקש לעדכן את מספר הטלפון'
  s[2].note = 'נדרש עדכון מספר טלפון מול המוסד'
  s[4].note = 'יש לבדוק שהאישור צורף לרישום'
  s[6].note = 'התלמיד ביקש להגיע יחד עם הכיתה'
  s[8].note = 'נדרש תיאום נגישות מראש'
  s[11].dq = { reason: 'רשום במוסד אחר (כפילות)', note: 'מופיע גם ברשימת תיכון הדרים', by: 'office', byName: 'צוות הקבלה, אוניברסיטת שקד', at: '22.10.2026' }
  s[14].note = 'התקבל עדכון מהמוסד לגבי פרטי הקשר'
  s[21].note = 'יש לוודא השתתפות לפני קביעת השיבוץ'
  s[35].note = 'הערה לדוגמה לצורך בדיקת התצוגה'
  s[47].note = 'יש לתאם הגעה יחד עם הכיתה'
  s[83].note = 'המוסד ביקש לתאם מועד חלופי במקרה הצורך'
  s[128].note = 'המוסד ביקש לוודא קבלת אישור הורים'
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
const L = (d: string): PickedDate => ({ d, by: 'office', at: '22.10.2026' })

export function mockInsts(): Inst[] {
  return [
    { id: 'i1', name: 'תיכון הדרים', code: '440123', part: true, maxDates: { bog: 3, tz: 3 }, status: 'done', note: 'נשמח שהתלמידים יגיעו בשעות הבוקר בלבד, בגלל מבחני מתכונת אחר הצהריים.', noteAt: '14.10.2026', upd: { by: 'office', at: '22.10.2026' }, dates: { bog: [S('2026-11-17'), S('2026-11-24'), L('2026-12-01')], tz: [S('2027-01-04'), S('2027-01-11'), S('2027-01-18')] } },
    { id: 'i2', name: 'מקיף אלון', code: '441087', part: true, maxDates: { bog: 3, tz: 3 }, status: 'done', note: '', upd: { by: 'school', at: '18.10.2026' }, dates: { bog: [S('2026-11-24'), S('2026-12-08'), S('2026-12-15')], tz: [S('2027-01-04'), S('2027-01-20'), S('2027-01-27')] } },
    { id: 'i3', name: 'אולפנת שירה', code: '442310', part: true, maxDates: { bog: 3, tz: 3 }, status: 'done', note: 'שתי הכיתות יגיעו יחד באוטובוס משותף, ולכן נעדיף שהתאריכים של בוגרות וצעירות יהיו באותו שבוע.', noteAt: '20.10.2026', upd: { by: 'school', at: '20.10.2026' }, dates: { bog: [S('2026-11-19'), S('2026-11-24'), S('2026-12-10')], tz: [S('2027-01-11'), S('2027-01-20'), S('2027-02-03')] } },
    { id: 'i4', name: 'תיכון נווה ים', code: '443502', part: true, maxDates: { bog: 3, tz: 3 }, status: 'done', note: '', upd: { by: 'school', at: '21.10.2026' }, dates: { bog: [S('2026-12-24'), S('2026-12-08')], tz: [S('2027-01-06'), S('2027-01-27'), S('2027-02-08')] } },
    { id: 'i5', name: 'מקיף רמות', code: '444218', part: true, maxDates: { bog: 3, tz: 3 }, status: 'progress', note: '', upd: null, dates: { bog: [], tz: [] } },
    { id: 'i6', name: 'תיכון שקד', code: '445731', part: true, maxDates: { bog: 3, tz: 3 }, status: 'progress', note: '', upd: null, dates: { bog: [], tz: [] } },
    { id: 'i7', name: 'ישיבת אור', code: '446095', part: false, maxDates: { bog: 3, tz: 3 }, status: 'none', note: '', upd: null, dates: { bog: [], tz: [] } },
    { id: 'i8', name: 'תיכון הגפן', code: '447640', part: true, maxDates: { bog: 3, tz: 3 }, status: 'none', note: '', upd: null, dates: { bog: [], tz: [] } },
    { id: 'i9', name: 'מקיף גלבוע', code: '447815', part: true, maxDates: { bog: 3, tz: 3 }, status: 'done', note: '', upd: { by: 'school', at: '23.10.2026' }, dates: { bog: [S('2026-11-30'), S('2026-12-02'), S('2026-12-16')], tz: [S('2027-01-25'), S('2027-02-01')] } },
    { id: 'i10', name: 'תיכון עמק חפר', code: '447932', part: true, maxDates: { bog: 3, tz: 3 }, status: 'done', note: '', upd: { by: 'school', at: '24.10.2026' }, dates: { bog: [S('2026-12-02')], tz: [S('2027-01-18'), S('2027-01-25'), S('2027-02-15')] } },
  ]
}

/** District institutions the office can add to its list. */
export function mockCatalog(): { name: string; code: string }[] {
  return [
    { name: 'תיכון רעות', code: '448112' },
    { name: 'מקיף הדר', code: '448239' },
    { name: 'אולפנת נועם', code: '448357' },
    { name: 'תיכון גבעות', code: '448461' },
    { name: 'ישיבת נחלים', code: '448578' },
    { name: 'מקיף אשלים', code: '448690' },
  ]
}

export const PREV_YEAR = 'תשפ״ו'
/** Codes of the institutions that took part in the previous year. */
export const PREV_YEAR_CODES = ['440123', '441087', '442310', '443502', '446095', '448239']

export function mockSpecials(): Special[] {
  return [
    { d: '2026-11-19', desc: 'יום עיון לצוות הקבלה', quota: 0 },
    { d: '2026-12-08', desc: 'חנוכה — פעילות מצומצמת', quota: 60 },
    { d: '2026-12-24', desc: 'טקס חלוקת תארים', quota: 0 },
    { d: '2027-01-12', desc: 'ביקור נשיא האוניברסיטה', quota: 80 },
    { d: '2026-11-04', desc: 'כנס ראשי מחלקות', quota: 0 },
    { d: '2026-11-11', desc: 'יום הזיכרון ליצחק רבין — פעילות מקוצרת', quota: 90 },
    { d: '2026-11-26', desc: 'תחזוקת מערכות', quota: 0 },
    { d: '2026-12-03', desc: 'ביקור משלחת אקדמית', quota: 70 },
    { d: '2026-12-07', desc: 'חנוכה — נר ראשון', quota: 100 },
    { d: '2026-12-14', desc: 'הדרכת צוות', quota: 0 },
    { d: '2026-12-17', desc: 'יום ספורט לסגל', quota: 50 },
    { d: '2026-12-22', desc: 'ביקורת פנימית', quota: 80 },
    { d: '2026-12-31', desc: 'סוף שנה אזרחית', quota: 0 },
    { d: '2027-01-05', desc: 'יום עיון לסגל ההוראה', quota: 60 },
    { d: '2027-01-14', desc: 'שיפוץ מרכז המבקרים', quota: 0 },
    { d: '2027-01-19', desc: 'תרגיל פינוי בקמפוס', quota: 0 },
    { d: '2027-01-26', desc: 'תקופת בחינות', quota: 90 },
    { d: '2027-02-02', desc: 'ט״ו בשבט — פעילות מצומצמת', quota: 100 },
    { d: '2027-02-10', desc: 'ביקור הוועד המנהל', quota: 70 },
    { d: '2027-02-17', desc: 'יום גיבוש לצוות', quota: 0 },
    { d: '2027-02-23', desc: 'הדרכה על מערכת חדשה', quota: 80 },
  ]
}
