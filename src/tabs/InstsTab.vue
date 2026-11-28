<script setup lang="ts">
import { computed } from 'vue'
import { countOf, flash, partInsts, state } from '@/store'
import Icon from '@/components/Icon.vue'
import type { Inst } from '@/types'

const props = defineProps<{ q: string }>()
const ST = { done: ['סיים', 'chip chip-ok'], progress: ['בתהליך', 'chip chip-prog'], none: ['לא התחיל', 'chip chip-none'] } as const
const rows = computed(() => state.insts.filter(i => !props.q.trim() || (i.name + ' ' + i.code).includes(props.q.trim())))
const toggle = (i: Inst) => { i.part = !i.part; flash(i.part ? i.name + ' סומן כמשתתף' : i.name + ' סומן כלא משתתף') }
</script>

<template>
  <div class="card fill-card">
    <div class="card-h" style="flex-shrink: 0"><h3 class="card-t">בתי ספר שותפים</h3><span style="font-size: 13.5px; color: #6D6E8D">{{ partInsts.length }} מתוך {{ state.insts.length }} משתתפים</span></div>
    <div class="fill-body scroll" role="table" aria-label="מוסדות לימוד">
      <div class="tbl-head cols-in" role="row"><span role="columnheader">שם המוסד</span><span role="columnheader">סמל מוסד</span><span role="columnheader">תלמידים</span><span role="columnheader">סטטוס</span><span role="columnheader">משתתף בימי החשיפה</span><span role="columnheader">הערת המוסד</span></div>
      <div v-for="i in rows" :key="i.id" class="tbl-row cols-in" role="row">
        <span role="cell" class="ell" style="font-weight: 600">{{ i.name }}</span>
        <span role="cell" class="num">{{ i.code }}</span>
        <span role="cell" class="num">{{ countOf(i.id) }}</span>
        <span role="cell"><span :class="i.part ? ST[i.status][1] : 'chip chip-gray'">{{ i.part ? ST[i.status][0] : 'לא משתתף' }}</span></span>
        <span role="cell" style="display: flex; align-items: center; gap: 10px"><button class="switch" :aria-pressed="i.part" :aria-label="'משתתף בימי החשיפה: ' + i.name" @click="toggle(i)"><span class="knob"></span></button><span style="font-size: 13.5px; color: #6D6E8D">{{ i.part ? 'משתתף' : 'לא משתתף' }}</span></span>
        <span role="cell">
          <button v-if="i.note" class="link-btn" style="display: inline-flex; align-items: center; gap: 6px; font-size: 13.5px" @click="state.modal = { type: 'note', inst: i.id }"><Icon name="chat" :size="16" />צפייה</button>
          <span v-else style="color: #ACACBE">—</span>
        </span>
      </div>
      <div v-if="!rows.length" class="empty">אין מוסדות שתואמים לחיפוש</div>
    </div>
  </div>
</template>
