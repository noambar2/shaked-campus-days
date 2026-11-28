<script setup lang="ts">
import { computed } from 'vue'
import { flash, instById, partInsts, state } from '@/store'
import Icon from '@/components/Icon.vue'
import type { Student } from '@/types'

const props = defineProps<{ q: string; fOpen: boolean; filters: { inst: string; cls: string; st: string } }>()
defineEmits<{ clear: [] }>()

const order = computed(() => Object.fromEntries(state.insts.map((i, k) => [i.id, k])))
const rows = computed(() => {
  const q = props.q.trim()
  const f = props.filters
  return state.students
    .filter(x => {
      if (f.inst && x.inst !== f.inst) return false
      if (f.cls && x.cls !== f.cls) return false
      if (f.st === 'ok' && x.dq) return false
      if (f.st === 'dq' && !x.dq) return false
      if (q && (x.tz + ' ' + x.fn + ' ' + x.ln + ' ' + x.phone + ' ' + instById.value[x.inst]?.name).indexOf(q) < 0) return false
      return true
    })
    .sort((a, b) => order.value[a.inst] - order.value[b.inst] || a.ln.localeCompare(b.ln, 'he'))
})
const total = computed(() => state.students.length)
const dqTitle = (x: Student) => x.dq ? 'נפסל ע״י ' + x.dq.byName + ' ב-' + x.dq.at + ' · סיבה: ' + x.dq.reason + (x.dq.note ? ' — ' + x.dq.note : '') : ''
const add = () => {
  state.modal = { type: 'student', key: null, draft: { key: '', tz: '', fn: '', ln: '', inst: partInsts.value[0]?.id || '', cls: 'יב', num: '', phone: '', note: '', dq: null }, err: '' }
}
const edit = (x: Student) => (state.modal = { type: 'student', key: x.key, draft: { ...x }, err: '' })
const undq = (x: Student) => { x.dq = null; flash('הפסילה בוטלה') }
</script>

<template>
  <div v-if="fOpen" class="card" style="flex-shrink: 0; display: flex; align-items: flex-end; gap: 14px; padding: 14px 20px">
    <div class="field" style="flex: 1.4"><label class="lbl" for="f-inst">מוסד לימוד</label>
      <select id="f-inst" v-model="filters.inst" class="select"><option value="">כל המוסדות</option><option v-for="o in partInsts" :key="o.id" :value="o.id">{{ o.name }}</option></select></div>
    <div class="field" style="flex: 1"><label class="lbl" for="f-cls">כיתה</label>
      <select id="f-cls" v-model="filters.cls" class="select"><option value="">כל הכיתות</option><option value="יא">יא (צעירים)</option><option value="יב">יב (בוגרים)</option></select></div>
    <div class="field" style="flex: 1"><label class="lbl" for="f-st">סטטוס תלמיד</label>
      <select id="f-st" v-model="filters.st" class="select"><option value="">הכל</option><option value="ok">פעיל</option><option value="dq">נפסל</option></select></div>
    <button class="btn btn-ghost" @click="$emit('clear')">ניקוי</button>
  </div>
  <div class="card fill-card">
    <div class="card-h" style="flex-shrink: 0">
      <h3 class="card-t">רשימת תלמידים <span class="num" style="font-weight: 400; color: #6D6E8D">· {{ rows.length === total ? total + ' תלמידים' : rows.length + ' מתוך ' + total }}</span></h3>
      <button class="btn btn-primary btn-sm" @click="add"><Icon name="plus" :size="16" :sw="2.2" />הוספת תלמיד</button>
    </div>
    <div class="fill-body scroll" role="table" aria-label="רשימת תלמידים">
      <div class="tbl-head cols-ls" role="row"><span role="columnheader">תעודת זהות</span><span role="columnheader">שם פרטי</span><span role="columnheader">שם משפחה</span><span role="columnheader">מוסד</span><span role="columnheader">כיתה</span><span role="columnheader">מס׳ כיתה</span><span role="columnheader">מס׳ טלפון</span><span role="columnheader">סטטוס</span><span role="columnheader" style="text-align: left">פעולות</span></div>
      <div v-for="x in rows" :key="x.key" :class="'tbl-row cols-ls' + (x.dq ? ' is-dq' : '')" role="row">
        <span class="num" role="cell">{{ x.tz }}</span>
        <span class="ell" role="cell">{{ x.fn }}</span>
        <span class="ell" role="cell">{{ x.ln }}</span>
        <span class="ell" role="cell" :title="instById[x.inst]?.name">{{ instById[x.inst]?.name }}</span>
        <span role="cell">{{ x.cls }}</span>
        <span class="num" role="cell">{{ x.num }}</span>
        <span class="num" role="cell" dir="ltr" style="text-align: right">{{ x.phone }}</span>
        <span role="cell"><span :class="x.dq ? 'chip chip-none' : 'chip chip-ok'" :title="dqTitle(x)"><Icon v-if="x.dq" name="ban" :size="12" :sw="2.4" />{{ x.dq ? 'נפסל ע״י האוניברסיטה' : 'פעיל' }}</span></span>
        <span role="cell" style="display: flex; justify-content: flex-end">
          <template v-if="!x.dq">
            <button class="icon-btn" aria-label="עריכת תלמיד" @click="edit(x)"><Icon name="edit" :size="17" /></button>
            <button class="icon-btn is-danger" aria-label="פסילת תלמיד" title="פסילה" @click="state.modal = { type: 'dq', key: x.key, reason: '', note: '' }"><Icon name="ban" :size="17" /></button>
          </template>
          <button v-else class="icon-btn" aria-label="ביטול פסילה" title="ביטול פסילה" @click="undq(x)"><Icon name="undo" :size="17" /></button>
        </span>
      </div>
      <div v-if="!rows.length" class="empty">אין תלמידים שתואמים לחיפוש או לסינון</div>
    </div>
  </div>
</template>
