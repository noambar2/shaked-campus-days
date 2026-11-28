<script setup lang="ts">
import { computed, ref } from 'vue'
import { flash, instById, partInsts, state } from '@/store'
import Icon from '@/components/Icon.vue'
import HoverTip from '@/components/HoverTip.vue'
import MultiSelectDropdown from '@/components/MultiSelectDropdown.vue'
import SortableHeader from '@/components/SortableHeader.vue'
import { GENDER_LABEL } from '@/lib/gender'
import { exportStudents } from '@/lib/exportExcel'
import type { Student } from '@/types'

const props = defineProps<{ q: string; fOpen: boolean; filters: { inst: string[]; cls: string[]; gender: string[]; st: string[] } }>()
defineEmits<{ clear: [] }>()

const instFilterOptions = computed(() => partInsts.value.map(inst => ({ value: inst.id, label: inst.name })))
const classFilterOptions = [
  { value: 'יא', label: 'יא (צעירים)' },
  { value: 'יב', label: 'יב (בוגרים)' },
]
const genderFilterOptions = [
  { value: 'm', label: 'זכר' },
  { value: 'f', label: 'נקבה' },
]
const statusFilterOptions = [
  { value: 'ok', label: 'פעיל' },
  { value: 'dq', label: 'הוצא מהזכאות' },
]
const order = computed(() => Object.fromEntries(state.insts.map((i, k) => [i.id, k])))

type SortKey = 'fn' | 'ln' | 'inst' | 'cls' | 'num' | 'age'
const sortKey = ref<SortKey | null>(null)
const sortDir = ref<'asc' | 'desc'>('asc')
const dateKey = (d?: string) => (d ? d.split('.').reverse().join('') : '')
const byDefault = (a: Student, b: Student) =>
  order.value[a.inst] - order.value[b.inst] || a.cls.localeCompare(b.cls, 'he') || Number(a.num) - Number(b.num) || a.ln.localeCompare(b.ln, 'he')
const byKey: Record<SortKey, (a: Student, b: Student) => number> = {
  fn: (a, b) => a.fn.localeCompare(b.fn, 'he'),
  ln: (a, b) => a.ln.localeCompare(b.ln, 'he'),
  inst: (a, b) => order.value[a.inst] - order.value[b.inst],
  cls: (a, b) => a.cls.localeCompare(b.cls, 'he'),
  num: (a, b) => Number(a.num) - Number(b.num),
  age: (a, b) => dateKey(a.age17Date).localeCompare(dateKey(b.age17Date)),
}
const compareRows = (a: Student, b: Student) => {
  if (!sortKey.value) return byDefault(a, b)
  const c = byKey[sortKey.value](a, b)
  return (sortDir.value === 'asc' ? c : -c) || byDefault(a, b)
}
// A third click on the same column returns to the default order.
const toggleSort = (key: SortKey) => {
  if (sortKey.value !== key) {
    sortKey.value = key
    sortDir.value = 'asc'
  } else if (sortDir.value === 'asc') sortDir.value = 'desc'
  else sortKey.value = null
}
const ariaSort = (key: SortKey) => (sortKey.value !== key ? 'none' : sortDir.value === 'asc' ? 'ascending' : 'descending')
const rows = computed(() => {
  const q = props.q.trim()
  const f = props.filters
  return state.students
    .filter(x => {
      if (f.inst.length && !f.inst.includes(x.inst)) return false
      if (f.cls.length && !f.cls.includes(x.cls)) return false
      if (f.gender.length && !f.gender.includes(x.gender ?? '')) return false
      if (f.st.length && !f.st.includes(x.dq ? 'dq' : 'ok')) return false
      if (q && (x.tz + ' ' + x.fn + ' ' + x.ln + ' ' + x.phone + ' ' + instById.value[x.inst]?.name).indexOf(q) < 0) return false
      return true
    })
    .sort(compareRows)
})
const total = computed(() => state.students.length)
const dqTitle = (x: Student) => x.dq ? 'הוצא מהזכאות ע״י ' + x.dq.byName + ' ב-' + x.dq.at + ' · סיבה: ' + x.dq.reason + (x.dq.note ? ' — ' + x.dq.note : '') : ''
const add = () => {
  state.modal = { type: 'student', key: null, draft: { key: '', tz: '', fn: '', ln: '', inst: partInsts.value[0]?.id || '', cls: 'יב', num: '', phone: '', note: '', dq: null }, err: '' }
}
const edit = (x: Student) => (state.modal = { type: 'student', key: x.key, draft: { ...x }, err: '' })
const undq = (x: Student) => { x.dq = null; flash('התלמיד הוחזר לזכאות') }
// Export what's on screen; returns whether a search or filter narrowed it.
defineExpose({
  exportData: () => {
    exportStudents(rows.value, state.insts)
    return !!props.q.trim() || Object.values(props.filters).some(v => v.length)
  },
})
</script>

<template>
  <div v-if="fOpen" class="card" style="flex-shrink: 0; display: flex; flex-wrap: wrap; align-items: flex-end; gap: 12px; padding: 14px 20px">
    <MultiSelectDropdown v-model="filters.inst" label="מוסד לימוד" :options="instFilterOptions" style="flex: 1.4 1 200px" />
    <MultiSelectDropdown v-model="filters.cls" label="כיתה" :options="classFilterOptions" style="flex: 1 1 150px" />
    <MultiSelectDropdown v-model="filters.gender" label="מגדר" :options="genderFilterOptions" style="flex: 1 1 140px" />
    <MultiSelectDropdown v-model="filters.st" label="סטטוס תלמיד" :options="statusFilterOptions" style="flex: 1 1 180px" />
    <button class="btn btn-ghost" @click="$emit('clear')">ניקוי סינונים</button>
  </div>
  <div class="card fill-card">
    <div class="card-h" style="flex-shrink: 0">
      <h3 class="card-t">רשימת תלמידים <span class="num" style="font-weight: 400; color: #6D6E8D">· {{ rows.length === total ? total + ' תלמידים' : rows.length + ' מתוך ' + total }}</span></h3>
      <button class="btn btn-primary btn-sm" @click="add"><Icon name="plus" :size="16" :sw="2.2" />הוספת תלמיד</button>
    </div>
    <div class="fill-body scroll" role="table" aria-label="רשימת תלמידים">
      <div class="tbl-head cols-ls" role="row">
        <span role="columnheader">תעודת זהות</span>
        <span role="columnheader" :aria-sort="ariaSort('fn')"><SortableHeader label="שם פרטי" :active="sortKey === 'fn'" :direction="sortDir" @click="toggleSort('fn')" /></span>
        <span role="columnheader" :aria-sort="ariaSort('ln')"><SortableHeader label="שם משפחה" :active="sortKey === 'ln'" :direction="sortDir" @click="toggleSort('ln')" /></span>
        <span role="columnheader">מגדר</span>
        <span role="columnheader" :aria-sort="ariaSort('inst')"><SortableHeader label="מוסד" :active="sortKey === 'inst'" :direction="sortDir" @click="toggleSort('inst')" /></span>
        <span role="columnheader" :aria-sort="ariaSort('cls')"><SortableHeader label="כיתה" :active="sortKey === 'cls'" :direction="sortDir" @click="toggleSort('cls')" /></span>
        <span role="columnheader" :aria-sort="ariaSort('num')"><SortableHeader label="מס׳ כיתה" :active="sortKey === 'num'" :direction="sortDir" @click="toggleSort('num')" /></span>
        <span role="columnheader" class="student-age17-date" title="התאריך שבו התלמיד/ה מגיע/ה לגיל 17" :aria-sort="ariaSort('age')"><SortableHeader label="תאריך גיל 17" :active="sortKey === 'age'" :direction="sortDir" @click="toggleSort('age')" /></span>
        <span role="columnheader">מס׳ טלפון</span>
        <span role="columnheader">הערות</span>
        <span role="columnheader">סטטוס</span>
        <span role="columnheader" style="text-align: left">פעולות</span>
      </div>
      <div v-for="x in rows" :key="x.key" :class="'tbl-row cols-ls' + (x.dq ? ' is-dq' : '')" role="row">
        <span class="num" role="cell">{{ x.tz }}</span>
        <span class="ell" role="cell">{{ x.fn }}</span>
        <span class="ell" role="cell">{{ x.ln }}</span>
        <span role="cell">{{ x.gender ? GENDER_LABEL[x.gender] : '—' }}</span>
        <span class="ell" role="cell" :title="instById[x.inst]?.name">{{ instById[x.inst]?.name }}</span>
        <span role="cell">{{ x.cls }}</span>
        <span class="num" role="cell">{{ x.num }}</span>
        <span class="num student-age17-date" role="cell" dir="ltr">{{ x.age17Date || '—' }}</span>
        <span class="num" role="cell" dir="ltr" style="text-align: right">{{ x.phone }}</span>
        <span role="cell" style="text-align: center">
          <HoverTip :text="x.note">
            <span
              class="student-note-icon"
              :class="{ 'has-note': !!x.note }"
              :aria-label="x.note ? 'הערה: ' + x.note : 'אין הערה'"
              :tabindex="x.note ? 0 : undefined"
            ><Icon name="chat" :size="17" :sw="2" /></span>
          </HoverTip>
        </span>
        <span role="cell" style="text-align: center">
          <span class="student-status-icon" :class="x.dq ? 'is-removed' : 'is-active'" :title="x.dq ? dqTitle(x) : 'פעיל'" :aria-label="x.dq ? 'הוצא מהזכאות' : 'פעיל'"><Icon :name="x.dq ? 'ban' : 'check'" :size="18" :sw="2.4" /></span>
        </span>
        <span role="cell" style="display: flex; justify-content: flex-end">
          <template v-if="!x.dq">
            <button class="icon-btn" aria-label="עריכת תלמיד" @click="edit(x)"><Icon name="edit" :size="17" /></button>
            <button class="icon-btn is-danger" aria-label="הוצאת תלמיד מהזכאות" title="הוצאה מהזכאות" @click="state.modal = { type: 'dq', key: x.key, reason: '', note: '' }"><Icon name="ban" :size="17" /></button>
          </template>
          <button v-else class="icon-btn" aria-label="החזרה לזכאות" title="החזרה לזכאות" @click="undq(x)"><Icon name="undo" :size="17" /></button>
        </span>
      </div>
      <div v-if="!rows.length" class="empty">אין תלמידים שתואמים לחיפוש או לסינון</div>
    </div>
  </div>
</template>
