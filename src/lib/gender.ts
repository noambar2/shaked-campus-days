import type { Gender, Student } from '@/types'

export const GENDER_LABEL: Record<Gender, string> = { m: 'זכר', f: 'נקבה' }

export const genderSplit = (list: Student[]) => ({
  m: list.filter(s => s.gender === 'm').length,
  f: list.filter(s => s.gender === 'f').length,
})

export const splitText = (list: Student[]) => {
  const g = genderSplit(list)
  return g.m + ' בנים · ' + g.f + ' בנות'
}
