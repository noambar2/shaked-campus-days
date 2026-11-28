<script setup lang="ts">
import { computed } from 'vue'
import { countOf, flash, partInsts, state } from '@/store'
import Icon from '@/components/Icon.vue'
import HoverTip from '@/components/HoverTip.vue'
import MultiSelectDropdown from '@/components/MultiSelectDropdown.vue'
import { exportInstitutions } from '@/lib/exportExcel'
import type { Inst } from '@/types'

const props = defineProps<{ q: string; fOpen: boolean; filters: { st: string[]; note: string[] } }>()
defineEmits<{ clear: [] }>()

const ST = { done: ['סיים', 'chip chip-ok'], progress: ['בתהליך', 'chip chip-prog'], none: ['לא התחיל', 'chip chip-none'] } as const
const MAX_DATES = 10
const statusFilterOptions = [
  { value: 'done', label: 'סיים' },
  { value: 'progress', label: 'בתהליך' },
  { value: 'none', label: 'לא התחיל' },
  { value: 'out', label: 'לא משתתף' },
]
const noteFilterOptions = [
  { value: 'yes', label: 'יש הערה' },
  { value: 'no', label: 'אין הערה' },
]

const statusOf = (i: Inst) => (i.part ? i.status : 'out')
const rows = computed(() => {
  const q = props.q.trim()
  const f = props.filters
  return state.insts.filter(i =>
    (!q || (i.name + ' ' + i.code).includes(q)) &&
    (!f.st.length || f.st.includes(statusOf(i))) &&
    (!f.note.length || f.note.includes(i.note ? 'yes' : 'no')))
})
const toggle = (i: Inst) => { i.part = !i.part; flash(i.part ? i.name + ' סומן כמשתתף' : i.name + ' סומן כלא משתתף') }
// One limit for the institution, applied to both groups.
const setMax = (i: Inst, n: number) => (i.maxDates = { bog: n, tz: n })
defineExpose({
  exportData: () => {
    exportInstitutions(rows.value, state.students)
    return !!props.q.trim() || Object.values(props.filters).some(v => v.length)
  },
})
</script>

<template>
  <div v-if="fOpen" class="card" style="flex-shrink: 0; display: flex; flex-wrap: wrap; align-items: flex-end; gap: 12px; padding: 14px 20px">
    <MultiSelectDropdown v-model="filters.st" label="סטטוס" :options="statusFilterOptions" style="flex: 1 1 200px" />
    <MultiSelectDropdown v-model="filters.note" label="הערת המוסד" :options="noteFilterOptions" style="flex: 1 1 180px" />
    <button class="btn btn-ghost" @click="$emit('clear')">ניקוי סינונים</button>
  </div>
  <div class="card fill-card">
    <div class="card-h" style="flex-shrink: 0">
      <h3 class="card-t">בתי ספר שותפים <span class="num" style="font-weight: 400; color: #6D6E8D">· {{ partInsts.length }} מתוך {{ state.insts.length }} משתתפים</span></h3>
      <div style="display: flex; align-items: center; gap: 8px">
        <button class="btn btn-ghost btn-sm" @click="state.modal = { type: 'copyYear' }"><Icon name="copy" :size="16" />העתקה משנה קודמת</button>
        <button class="btn btn-primary btn-sm" @click="state.modal = { type: 'addInsts', sel: [], q: '' }"><Icon name="plus" :size="16" :sw="2.2" />הוספת מוסדות</button>
      </div>
    </div>
    <div class="fill-body scroll" role="table" aria-label="מוסדות לימוד">
      <div class="tbl-head cols-in" role="row"><span role="columnheader">שם המוסד</span><span role="columnheader">סמל מוסד</span><span role="columnheader">תלמידים</span><span role="columnheader">סטטוס</span><span role="columnheader">מכסת תאריכים</span><span role="columnheader">משתתף בימי החשיפה</span><span role="columnheader" style="text-align: center">הערת המוסד</span></div>
      <div v-for="i in rows" :key="i.id" class="tbl-row cols-in" role="row">
        <span role="cell" class="ell" style="font-weight: 600">{{ i.name }}</span>
        <span role="cell" class="num">{{ i.code }}</span>
        <span role="cell" class="num">{{ countOf(i.id) }}</span>
        <span role="cell"><span :class="i.part ? ST[i.status][1] : 'chip chip-gray'">{{ i.part ? ST[i.status][0] : 'לא משתתף' }}</span></span>
        <span role="cell" class="stepper">
          <button class="icon-btn" :disabled="i.maxDates.bog <= 1" :aria-label="'הפחתת מכסת התאריכים של ' + i.name" @click="setMax(i, i.maxDates.bog - 1)"><Icon name="minus" :size="15" :sw="2.2" /></button>
          <span class="num" aria-live="polite">{{ i.maxDates.bog }}</span>
          <button class="icon-btn" :disabled="i.maxDates.bog >= MAX_DATES" :aria-label="'הגדלת מכסת התאריכים של ' + i.name" @click="setMax(i, i.maxDates.bog + 1)"><Icon name="plus" :size="15" :sw="2.2" /></button>
        </span>
        <span role="cell"><button class="switch" :aria-pressed="i.part" :aria-label="'משתתף בימי החשיפה: ' + i.name" @click="toggle(i)"><span class="knob"></span></button></span>
        <span role="cell" style="text-align: center">
          <HoverTip :text="i.note">
            <span class="student-note-icon" :class="{ 'has-note': !!i.note }" :aria-label="i.note ? 'הערת המוסד: ' + i.note : 'אין הערה'" :tabindex="i.note ? 0 : undefined"><Icon name="chat" :size="17" :sw="2" /></span>
          </HoverTip>
        </span>
      </div>
      <div v-if="!rows.length" class="empty">אין מוסדות שתואמים לחיפוש או לסינון</div>
    </div>
  </div>
</template>
