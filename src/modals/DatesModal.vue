<script setup lang="ts">
import { computed } from 'vue'
import { closeModal, flash, instById, state, type Modal } from '@/store'
import ModalBox from '@/components/Modal.vue'
import Calendar from '@/components/Calendar.vue'
import DateChip from '@/components/DateChip.vue'
import RemovedChip from '@/components/RemovedChip.vue'
import { GROUP_LABEL, openRemoved } from '@/lib/dates'
import type { Group, PickedDate } from '@/types'

const EDIT_AT = '10.11.2026'
const GROUPS: Group[] = ['bog', 'tz']
const m = computed(() => state.modal as Extract<Modal, { type: 'dates' }>)
const inst = computed(() => instById.value[m.value.inst])
const limit = (g: Group) => inst.value.maxDates[g]
const sorted = (g: Group) => m.value.draft[g].slice().sort((a, b) => (a.d < b.d ? -1 : 1))
const gray = (g: Group) => openRemoved(m.value.draft[g], m.value.removed[g])

const removeDate = (g: Group, cur: PickedDate) => {
  m.value.draft[g] = m.value.draft[g].filter(x => x !== cur)
  // A saved date is recorded as removed; a replacement only frees its slot, and a date added in this edit just disappears.
  if (!cur.from && inst.value.dates[g].includes(cur)) m.value.removed[g] = [...m.value.removed[g], { d: cur.d, at: EDIT_AT, prev: cur }]
}

const addDate = (g: Group, iso: string) => {
  if (m.value.draft[g].length >= limit(g)) return
  const back = m.value.removed[g].find(r => r.d === iso)
  if (back) {
    // Picking a removed date again restores it exactly, as if it was never edited.
    m.value.removed[g] = m.value.removed[g].filter(r => r !== back)
    m.value.draft[g] = m.value.draft[g].map(x => {
      if (x.from !== iso) return x
      const { from: _, ...rest } = x
      const slot = openRemoved(m.value.draft[g], m.value.removed[g])[0]
      return slot ? { ...rest, from: slot.d } : rest
    })
    m.value.draft[g] = [...m.value.draft[g], back.prev]
    return
  }
  // A new date replaces the first removed date that hasn't been replaced yet.
  const slot = gray(g)[0]
  m.value.draft[g] = [...m.value.draft[g], slot ? { d: iso, by: 'office', at: EDIT_AT, from: slot.d } : { d: iso, by: 'office', at: EDIT_AT }]
}

const onDay = (iso: string) => {
  const g = m.value.group
  const cur = m.value.draft[g].find(x => x.d === iso)
  if (cur) removeDate(g, cur)
  else addDate(g, iso)
}
const remove = (g: Group, d: string) => {
  const cur = m.value.draft[g].find(x => x.d === d)
  if (cur) removeDate(g, cur)
}

const hasConflict = computed(() => [...m.value.draft.bog, ...m.value.draft.tz].some(x => state.specials.some(s => s.d === x.d && s.quota === 0)))
const save = () => {
  inst.value.dates = { bog: m.value.draft.bog, tz: m.value.draft.tz }
  inst.value.removed = { bog: m.value.removed.bog, tz: m.value.removed.tz }
  inst.value.upd = { by: 'office', at: '10.11.2026' }
  closeModal()
  flash('התאריכים עודכנו והמוסד יקבל הודעה')
}
</script>
<template>
  <ModalBox :title="'עריכת תאריכים · ' + inst.name" sub="לחצו על יום בלוח כדי להוסיף או להסיר תאריך. תאריך חדש מחליף את התאריך הראשון שהוסר, והמוסד יקבל עדכון." :width="760" style="display: grid; grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr); gap: 24px; align-items: start">
    <div style="display: flex; flex-direction: column; gap: 12px">
      <div style="display: flex; gap: 8px">
        <button v-for="g in GROUPS" :key="g" class="grp-tab" :aria-pressed="m.group === g" @click="m.group = g"><span style="font-size: 14.5px; font-weight: 700">{{ GROUP_LABEL[g] }}</span><span class="num" style="font-size: 12.5px; color: #6D6E8D">{{ m.draft[g].length }} מתוך {{ limit(g) }} תאריכים</span></button>
      </div>
      <Calendar v-model:mi="m.mi" :picked="m.draft[m.group].map(x => x.d)" :max="limit(m.group)" small @toggle="onDay" />
    </div>
    <div style="display: flex; flex-direction: column; gap: 16px">
      <div v-for="(g, k) in GROUPS" :key="g" :style="'display: flex; flex-direction: column; gap: 8px' + (k ? '; padding-top: 14px; border-top: 1px solid #EAEDEF' : '')">
        <span style="font-size: 14px; font-weight: 600">{{ GROUP_LABEL[g] }}</span>
        <div class="dates-wrap">
          <DateChip v-for="x in sorted(g)" :key="x.d" :d="x.d" :by="x.by" :from="x.from" show-by removable @remove="remove(g, x.d)" />
          <RemovedChip v-for="x in gray(g)" :key="'r' + x.d" :removed="x" />
          <span v-if="!m.draft[g].length && !gray(g).length" style="font-size: 13px; color: #ACACBE">אין תאריכים</span>
        </div>
      </div>
      <div v-if="hasConflict" class="banner banner-err" style="font-size: 13.5px; padding: 10px 14px"><svg width="16" height="16" viewBox="0 0 24 24" fill="#FF1D47" aria-hidden="true" style="flex-shrink: 0; margin-top: 2px"><path d="M12 3l10 18H2z" /></svg><span>יש תאריכים שנופלים על יום חסום. הסירו אותם ובחרו תאריך חלופי.</span></div>
      <div v-if="inst.note" style="display: flex; flex-direction: column; gap: 4px; padding: 12px 14px; border-radius: 10px; background: #FCFDFF; border: 1px solid #EAEDEF"><span class="lbl">הערת המוסד לאוניברסיטה</span><span style="font-size: 13.5px; line-height: 1.6">{{ inst.note }}</span></div>
    </div>
    <template #footer><button class="btn btn-primary" @click="save">שמירת התאריכים</button><button class="btn btn-ghost" @click="closeModal">ביטול</button></template>
  </ModalBox>
</template>
